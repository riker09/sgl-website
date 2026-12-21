#!/usr/bin/env python3
"""Extract text and attachments from .eml email files.

For each .eml file the extracted content is written into a folder named
after the email, next to the source file:

    <stem>/<stem>.md   the text body as Markdown (UTF-8)
    <stem>/<name>      attachments, using their original filenames

Emails with only an HTML part are converted to Markdown (headings,
bold/italic, links, lists, line breaks, images with http(s) URLs; cid:
references are dropped). Existing files are overwritten, so the script can
be re-run safely. Turning an email into a website post remains a separate,
manual step.

Usage:
    python3 scripts/extract_email.py MAIL.eml [MORE.eml ...]
    mise run extract-email -- MAIL.eml
    python3 scripts/extract_email.py --json MAIL.eml   # JSON summary on stdout

Accepted inputs:
    - explicit file paths
    - shell globs (e.g. '*.eml' or 'inbox/*.eml')
    - directories (all *.eml inside are processed)

Import:
    from extract_email import parse_eml, save_extraction
    data = parse_eml('MAIL.eml')
    # data -> {'file', 'headers', 'date_iso', 'body', 'attachments'}
    # each attachment -> {'filename', 'content_type', 'size', 'payload'(bytes)}
    written = save_extraction(data)  # -> {'text': path, 'attachments': [paths]}
"""
from __future__ import annotations

import argparse
import email
import glob
import html as html_module
import json
import os
import re
import sys
from email import policy
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser


# --------------------------------------------------------------------------
# Header / text helpers
# --------------------------------------------------------------------------
def _decode(value) -> str:
    """Return a header value as a plain, decoded string.

    With policy.default headers are usually already decoded, but this also
    handles raw bytes and RFC 2047 encoded-words defensively.
    """
    if value is None:
        return ""
    if isinstance(value, bytes):
        value = value.decode("utf-8", "replace")
    value = str(value)
    if "=?" in value and "?=" in value:
        try:
            from email.header import decode_header

            return "".join(
                chunk.decode(cs or "utf-8", "replace")
                if isinstance(chunk, bytes)
                else chunk
                for chunk, cs in decode_header(value)
            )
        except Exception:
            pass
    return value


def _html_to_text(html: str) -> str:
    """Crude HTML -> plain-text conversion (last-resort fallback)."""
    text = re.sub(r"(?is)<(script|style).*?</\1>", "", html)
    text = re.sub(r"(?i)<br\s*/?>", "\n", text)
    text = re.sub(r"(?i)</(p|div|h[1-6]|li|tr|table)>", "\n", text)
    text = re.sub(r"(?s)<[^>]+>", "", text)
    return html_module.unescape(text)


_MD_SKIP_TAGS = {"script", "style", "head", "title"}
_MD_HEADING_TAGS = {"h1": 1, "h2": 2, "h3": 3, "h4": 4, "h5": 5, "h6": 6}
_MD_BLOCK_TAGS = {
    "p", "div", "section", "article", "header", "footer", "aside", "main",
    "nav", "address", "figure", "figcaption", "table", "thead", "tbody",
    "tfoot", "tr", "td", "th", "blockquote", "form", "fieldset",
} | set(_MD_HEADING_TAGS) | {"ul", "ol"}
_MD_INLINE_TAGS = {"strong": "**", "b": "**", "em": "*", "i": "*", "code": "`"}


class _HtmlToMarkdown(HTMLParser):
    """Convert HTML to Markdown using the stdlib html.parser.

    Covers the subset common in newsletter/report emails: headings,
    paragraphs, bold/italic/code, links, simple and nested lists, line
    breaks, horizontal rules, and images with http(s)/relative URLs.
    cid: image references are dropped (those images usually arrive as
    attachments anyway). Unsupported constructs degrade to plain text.
    """

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.out: list[str] = []
        self._skip = 0
        self._lists: list[list] = []  # entries: ["ol"|"ul", counter]
        self._link: tuple[str, list[str]] | None = None

    def _emit(self, text: str) -> None:
        if self._link is not None:
            self._link[1].append(text)
        else:
            self.out.append(text)

    def handle_starttag(self, tag: str, attrs) -> None:
        attr_map = dict(attrs)
        if tag in _MD_SKIP_TAGS:
            self._skip += 1
        elif self._skip:
            pass
        elif tag in _MD_HEADING_TAGS:
            self.out.append("\n\n" + "#" * _MD_HEADING_TAGS[tag] + " ")
        elif tag == "br":
            self._emit("\n")
        elif tag == "hr":
            self.out.append("\n\n---\n\n")
        elif tag == "li":
            if self._lists and self._lists[-1][0] == "ol":
                self._lists[-1][1] += 1
                self.out.append(f"\n{self._lists[-1][1]}. ")
            else:
                self.out.append("\n- ")
        elif tag in ("ul", "ol"):
            self._lists.append([tag, 0])
            self.out.append("\n\n")
        elif tag in _MD_INLINE_TAGS:
            self._emit(_MD_INLINE_TAGS[tag])
        elif tag == "a":
            self._link = (attr_map.get("href") or "", [])
        elif tag == "img":
            src = attr_map.get("src") or ""
            if src and not src.lower().startswith("cid:"):
                self._emit(f"![{attr_map.get('alt') or ''}]({src})")
        elif tag in _MD_BLOCK_TAGS:
            self.out.append("\n\n")

    def handle_endtag(self, tag: str) -> None:
        if tag in _MD_SKIP_TAGS:
            self._skip = max(0, self._skip - 1)
        elif self._skip:
            pass
        elif tag in _MD_HEADING_TAGS:
            self.out.append("\n\n")
        elif tag in ("ul", "ol"):
            if self._lists:
                self._lists.pop()
            self.out.append("\n\n")
        elif tag in _MD_INLINE_TAGS:
            self._emit(_MD_INLINE_TAGS[tag])
        elif tag == "a" and self._link is not None:
            href, buf = self._link
            self._link = None
            text = "".join(buf).strip()
            self.out.append(f"[{text}]({href})" if href else text)
        elif tag in _MD_BLOCK_TAGS:
            self.out.append("\n\n")

    def handle_data(self, data: str) -> None:
        if not self._skip:
            self._emit(data)


def _html_to_markdown(html: str) -> str:
    """Convert HTML to Markdown; crude text stripping as last resort."""
    parser = _HtmlToMarkdown()
    try:
        parser.feed(html)
        parser.close()
        text = "".join(parser.out)
    except Exception:
        text = _html_to_text(html)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = text.strip()
    return text + "\n" if text else ""


def _part_text(part) -> str:
    """Decode a text/* part to a string using its declared charset."""
    try:
        content = part.get_content()
    except Exception:
        content = part.get_payload(decode=True)
    if isinstance(content, bytes):
        charset = part.get_content_charset() or "utf-8"
        return content.decode(charset, errors="replace")
    return content if content is not None else ""


# --------------------------------------------------------------------------
# Extraction (read-only)
# --------------------------------------------------------------------------
def _extract_body(msg) -> str:
    """Return the message body, preferring text/plain over text/html."""
    plain = None
    html = None
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_disposition() == "attachment":
                continue
            ctype = part.get_content_type()
            if ctype == "text/plain" and plain is None:
                plain = _part_text(part)
            elif ctype == "text/html" and html is None:
                html = _part_text(part)
    else:
        ctype = msg.get_content_type()
        if ctype == "text/plain":
            plain = _part_text(msg)
        elif ctype == "text/html":
            html = _part_text(msg)

    if plain is not None:
        return plain
    if html is not None:
        return _html_to_markdown(html)
    return ""


def _extract_attachments(msg) -> list[dict]:
    """Return a list of attachment dicts (filename, content_type, size, payload).

    A part counts as an attachment when its Content-Disposition is
    'attachment', or when it carries a filename and is not a text body part.
    """
    result: list[dict] = []
    if not msg.is_multipart():
        return result
    for part in msg.walk():
        ctype = part.get_content_type()
        disp = part.get_content_disposition()
        filename = part.get_filename()
        is_text_body = ctype in ("text/plain", "text/html")
        if disp == "attachment" or (filename and not is_text_body):
            payload = part.get_payload(decode=True) or b""
            result.append(
                {
                    "filename": filename or f"part-{len(result) + 1}",
                    "content_type": ctype,
                    "size": len(payload),
                    "payload": payload,
                }
            )
    return result


def parse_eml(path: str) -> dict:
    """Parse an .eml file and return its headers, body, and attachments.

    This function only reads the file; it never writes anything.
    """
    with open(path, "rb") as fh:
        msg = email.message_from_binary_file(fh, policy=policy.default)

    headers = {
        "subject": _decode(msg.get("Subject")),
        "from": _decode(msg.get("From")),
        "to": _decode(msg.get("To")),
        "date": _decode(msg.get("Date")),
        "message_id": _decode(msg.get("Message-ID")),
    }

    date_iso = None
    if headers["date"]:
        try:
            date_iso = parsedate_to_datetime(headers["date"]).isoformat()
        except Exception:
            date_iso = None

    return {
        "file": path,
        "headers": headers,
        "date_iso": date_iso,
        "body": _extract_body(msg),
        "attachments": _extract_attachments(msg),
    }


# --------------------------------------------------------------------------
# Output (writes next to the source .eml)
# --------------------------------------------------------------------------
def save_extraction(data: dict) -> dict:
    """Write the extracted text and attachments next to the source .eml.

    Layout, relative to the email's directory:
        <stem>/<stem>.md  text body as Markdown, UTF-8
        <stem>/<name>     attachments with their original filenames

    Existing files are overwritten. Duplicate attachment names within one
    email get -2, -3, ... suffixes. Returns {"text": path, "attachments":
    [paths]}.
    """
    src = data["file"]
    out_dir = os.path.dirname(os.path.abspath(src))
    stem = os.path.splitext(os.path.basename(src))[0] or "email"

    att_dir = os.path.join(out_dir, stem)
    os.makedirs(att_dir, exist_ok=True)

    body = data["body"]
    if body and not body.endswith("\n"):
        body += "\n"
    text_path = os.path.join(att_dir, f"{stem}.md")
    with open(text_path, "w", encoding="utf-8") as fh:
        fh.write(body)

    attachment_paths: list[str] = []
    if data["attachments"]:
        used: set[str] = set()
        for i, att in enumerate(data["attachments"], 1):
            name = os.path.basename((att.get("filename") or "").strip())
            if name in ("", ".", ".."):
                name = f"attachment-{i}"
            candidate, n = name, 2
            while candidate in used:
                base, ext = os.path.splitext(name)
                candidate = f"{base}-{n}{ext}"
                n += 1
            used.add(candidate)
            path = os.path.join(att_dir, candidate)
            with open(path, "wb") as fh:
                fh.write(att.get("payload") or b"")
            attachment_paths.append(path)

    return {"text": text_path, "attachments": attachment_paths}


# --------------------------------------------------------------------------
# CLI
# --------------------------------------------------------------------------
def _resolve_paths(args: list[str]) -> list[str]:
    """Expand globs and directories into a list of file paths."""
    paths: list[str] = []
    for a in args:
        if any(ch in a for ch in "*?["):
            paths.extend(sorted(glob.glob(a)))
        elif os.path.isdir(a):
            paths.extend(sorted(glob.glob(os.path.join(a, "*.eml"))))
        else:
            paths.append(a)
    return paths


def _print_summary(data: dict, written: dict) -> None:
    h = data["headers"]
    date = h["date"]
    if data["date_iso"]:
        date = f"{date}  ({data['date_iso']})"
    print(f"{data['file']}:")
    print(f"  Subject: {h['subject']}")
    print(f"  Date: {date}")
    print(f"  Text: {written['text']}")
    if written["attachments"]:
        att_dir = os.path.dirname(written["attachments"][0])
        print(f"  Attachments ({len(written['attachments'])}) -> {att_dir}/")
        for path in written["attachments"]:
            print(f"    - {os.path.basename(path)}")
    else:
        print("  Attachments: none")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "emails",
        nargs="+",
        metavar="EML",
        help="one or more .eml files (globs and directories are accepted)",
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="print a JSON summary (paths + metadata) to stdout; files are still written",
    )
    args = parser.parse_args(argv)

    paths = _resolve_paths(args.emails)
    if not paths:
        parser.error("no .eml files matched")

    results: list[tuple[dict, dict]] = []
    for p in paths:
        try:
            data = parse_eml(p)
        except OSError as e:
            print(f"Error reading {p}: {e}", file=sys.stderr)
            continue
        results.append((data, save_extraction(data)))

    if args.json:
        out = [
            {
                "file": d["file"],
                "headers": d["headers"],
                "date_iso": d["date_iso"],
                "text_path": w["text"],
                "attachments": [
                    {
                        "filename": a["filename"],
                        "content_type": a["content_type"],
                        "size": a["size"],
                        "path": path,
                    }
                    for a, path in zip(d["attachments"], w["attachments"])
                ],
            }
            for d, w in results
        ]
        print(json.dumps(out, indent=2, ensure_ascii=False))
    else:
        for d, w in results:
            _print_summary(d, w)

    return 0


if __name__ == "__main__":
    sys.exit(main())