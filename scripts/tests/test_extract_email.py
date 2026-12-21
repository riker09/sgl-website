#!/usr/bin/env python3
"""Tests for extract_email.py — standard library only, no dependencies.

Run with:
    python3 scripts/tests/test_extract_email.py

All emails below are synthetic (invented names and addresses), so no real
personal data is stored in the repository.
"""
import base64
import contextlib
import io
import json
import os
import sys
import tempfile
import unittest

# The script under test lives one level up, in scripts/.
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

from extract_email import (  # noqa: E402
    _html_to_markdown,
    _resolve_paths,
    main,
    parse_eml,
    save_extraction,
)

FAKE_JPEG = b"\xff\xd8\xff\xe0synthetic-jpeg-payload\xff\xd9"
FAKE_JPEG_B64 = base64.b64encode(FAKE_JPEG).decode("ascii")

# Mirrors the real-world shape of the press-report emails: multipart/mixed
# with a multipart/alternative body plus image attachments. The second
# attachment intentionally lacks a filename in Content-Disposition (only the
# Content-Type name= is set), like the Gmail/Apple Mail exports we receive.
MULTIPART_EML = f"""\
From: Erika Beispiel <erika.beispiel@example.com>
To: presse@sg-lagesbuettel.de
Subject: =?UTF-8?Q?Bericht_Jugendweihnachtsfeier_SG_Lagesb=C3=BCttel?=
Date: Sun, 20 Dec 2026 23:25:15 +0100
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="BOUNDARY"

--BOUNDARY
Content-Type: multipart/alternative; boundary="ALT"

--ALT
Content-Type: text/plain; charset="UTF-8"
Content-Transfer-Encoding: quoted-printable

Spiel, Spa=C3=9F und leuchtende Farben bei der Jugendweihnachtsfeier.

--ALT
Content-Type: text/html; charset="UTF-8"
Content-Transfer-Encoding: quoted-printable

<p>Spiel, Spa&szlig; und leuchtenden Farben bei der
Jugendweihnachtsfeier.</p>

--ALT--

--BOUNDARY
Content-Type: image/jpeg; name="IMG_8811.jpeg"
Content-Disposition: attachment; filename="IMG_8811.jpeg"
Content-Transfer-Encoding: base64

{FAKE_JPEG_B64}

--BOUNDARY
Content-Type: image/jpeg; name="dd496465-026f-4155-be07-cee5c22ed669.jpeg"
Content-Disposition: attachment;
Content-Transfer-Encoding: base64

{FAKE_JPEG_B64}

--BOUNDARY--
"""

# Two attachments sharing a filename plus one without any filename at all.
DUPLICATE_NAMES_EML = f"""\
Subject: Doppelte Namen
Content-Type: multipart/mixed; boundary="B"

--B
Content-Type: image/jpeg; name="foto.jpeg"
Content-Disposition: attachment; filename="foto.jpeg"
Content-Transfer-Encoding: base64

{FAKE_JPEG_B64}

--B
Content-Type: image/jpeg; name="foto.jpeg"
Content-Disposition: attachment; filename="foto.jpeg"
Content-Transfer-Encoding: base64

{FAKE_JPEG_B64}

--B
Content-Type: image/jpeg
Content-Disposition: attachment;
Content-Transfer-Encoding: base64

{FAKE_JPEG_B64}

--B--
"""

HTML_ONLY_EML = """\
Subject: Nur HTML
Date: Mon, 21 Dec 2026 10:00:00 +0100
Content-Type: text/html; charset="UTF-8"

<html><body><h2>Nur HTML</h2><p>Hallo <b>Welt</b> und <a href="https://sg-lagesbuettel.de">Verein</a></p><ul><li>Eins</li><li>Zwei</li></ul><script>doNotInclude()</script></body></html>
"""

PLAIN_ONLY_EML = """\
Subject: Nur Text
Date: Mon, 21 Dec 2026 11:00:00 +0100
Content-Type: text/plain; charset="UTF-8"

Einfacher Text, keine Anhänge.
"""


def _write_eml(tmp: str, name: str, raw: str) -> str:
    path = os.path.join(tmp, name)
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(raw)
    return path


class ParseEmlTests(unittest.TestCase):
    def _parse(self, raw: str) -> dict:
        with tempfile.TemporaryDirectory() as tmp:
            path = _write_eml(tmp, "mail.eml", raw)
            data = parse_eml(path)
            # parse_eml must not write anything (writing happens in
            # save_extraction)
            self.assertEqual(os.listdir(tmp), ["mail.eml"])
        return data

    def test_multipart_extraction(self):
        data = self._parse(MULTIPART_EML)

        self.assertEqual(
            data["headers"]["subject"],
            "Bericht Jugendweihnachtsfeier SG Lagesbüttel",
        )
        self.assertEqual(
            data["headers"]["from"], "Erika Beispiel <erika.beispiel@example.com>"
        )
        self.assertEqual(data["date_iso"], "2026-12-20T23:25:15+01:00")

        # the text/plain part must win over the text/html part
        self.assertIn("Spiel, Spaß und leuchtende Farben", data["body"])
        self.assertNotIn("<p>", data["body"])

        attachments = data["attachments"]
        self.assertEqual(
            [a["filename"] for a in attachments],
            ["IMG_8811.jpeg", "dd496465-026f-4155-be07-cee5c22ed669.jpeg"],
        )
        for att in attachments:
            self.assertEqual(att["content_type"], "image/jpeg")
            self.assertEqual(att["payload"], FAKE_JPEG)
            self.assertEqual(att["size"], len(FAKE_JPEG))

    def test_html_only_converted_to_markdown(self):
        data = self._parse(HTML_ONLY_EML)
        body = data["body"]
        self.assertIn("## Nur HTML", body)
        self.assertIn("Hallo **Welt**", body)
        self.assertIn("[Verein](https://sg-lagesbuettel.de)", body)
        self.assertIn("- Eins", body)
        self.assertIn("- Zwei", body)
        self.assertNotIn("doNotInclude", body)
        self.assertNotIn("<", body)
        self.assertEqual(data["attachments"], [])

    def test_plain_only_single_part(self):
        data = self._parse(PLAIN_ONLY_EML)
        self.assertEqual(data["body"].strip(), "Einfacher Text, keine Anhänge.")
        self.assertEqual(data["attachments"], [])

    def test_missing_date_header(self):
        data = self._parse("Subject: Kein Datum\n\nText.\n")
        self.assertEqual(data["headers"]["date"], "")
        self.assertIsNone(data["date_iso"])


class HtmlToMarkdownTests(unittest.TestCase):
    def test_headings_bold_italic_links(self):
        md = _html_to_markdown(
            '<h2>Titel</h2><p>Hallo <b>Welt</b> und <em>schön</em>, '
            '<a href="https://sg-lagesbuettel.de">Verein</a>.</p>'
        )
        self.assertIn("## Titel", md)
        self.assertIn("**Welt**", md)
        self.assertIn("*schön*", md)
        self.assertIn("[Verein](https://sg-lagesbuettel.de)", md)
        self.assertNotIn("<", md)

    def test_lists(self):
        md = _html_to_markdown(
            "<ul><li>Eins</li><li>Zwei</li></ul>"
            "<ol><li>A</li><li>B</li></ol>"
        )
        self.assertIn("- Eins", md)
        self.assertIn("- Zwei", md)
        self.assertIn("1. A", md)
        self.assertIn("2. B", md)

    def test_breaks_script_images_entities(self):
        md = _html_to_markdown(
            'A<br>B<script>x()</script>'
            '<img src="http://x/i.png" alt="pic">'
            '<img src="cid:inline@example.com" alt="hidden"> T&amp;D'
        )
        self.assertIn("A\nB", md)
        self.assertNotIn("x()", md)
        self.assertIn("![pic](http://x/i.png)", md)
        self.assertNotIn("cid:", md)
        self.assertIn("T&D", md)
        self.assertNotIn("<", md)


class SaveExtractionTests(unittest.TestCase):
    def test_writes_md_and_attachments_into_one_folder(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = _write_eml(tmp, "Mail.eml", MULTIPART_EML)
            data = parse_eml(src)
            written = save_extraction(data)

            self.assertEqual(written["text"], os.path.join(tmp, "Mail", "Mail.md"))
            self.assertEqual(sorted(os.listdir(tmp)), ["Mail", "Mail.eml"])
            with open(written["text"], encoding="utf-8") as fh:
                self.assertEqual(fh.read(), data["body"])

            self.assertEqual(
                sorted(os.listdir(os.path.join(tmp, "Mail"))),
                ["IMG_8811.jpeg", "Mail.md", "dd496465-026f-4155-be07-cee5c22ed669.jpeg"],
            )
            for path, att in zip(written["attachments"], data["attachments"]):
                with open(path, "rb") as fh:
                    self.assertEqual(fh.read(), att["payload"])

    def test_duplicate_and_unnamed_attachments(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = _write_eml(tmp, "Dup.eml", DUPLICATE_NAMES_EML)
            written = save_extraction(parse_eml(src))
            # the parser names unnamed attachments part-N; save_extraction
            # keeps that name and dedupes the duplicate
            self.assertEqual(
                [os.path.basename(p) for p in written["attachments"]],
                ["foto.jpeg", "foto-2.jpeg", "part-3"],
            )

    def test_rerun_overwrites(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = _write_eml(tmp, "Mail.eml", MULTIPART_EML)
            data = parse_eml(src)
            save_extraction(data)
            written = save_extraction(data)  # second run must not fail
            self.assertTrue(os.path.exists(written["text"]))


class ResolvePathsTests(unittest.TestCase):
    def test_directory_and_glob(self):
        with tempfile.TemporaryDirectory() as tmp:
            for name in ("b.eml", "a.eml", "c.txt"):
                with open(os.path.join(tmp, name), "w", encoding="utf-8") as fh:
                    fh.write("")

            paths = _resolve_paths([tmp])
            self.assertEqual([os.path.basename(p) for p in paths], ["a.eml", "b.eml"])

            paths = _resolve_paths([os.path.join(tmp, "*.eml")])
            self.assertEqual(len(paths), 2)


class CliTests(unittest.TestCase):
    def test_main_writes_extraction_folder(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = _write_eml(tmp, "Presse.eml", MULTIPART_EML)
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                rc = main([src])
            self.assertEqual(rc, 0)
            self.assertEqual(sorted(os.listdir(tmp)), ["Presse", "Presse.eml"])
            self.assertEqual(
                sorted(os.listdir(os.path.join(tmp, "Presse"))),
                ["IMG_8811.jpeg", "Presse.md", "dd496465-026f-4155-be07-cee5c22ed669.jpeg"],
            )
            self.assertIn("Presse.md", buf.getvalue())

    def test_main_json_summary(self):
        with tempfile.TemporaryDirectory() as tmp:
            src = _write_eml(tmp, "Presse.eml", MULTIPART_EML)
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                rc = main(["--json", src])
            self.assertEqual(rc, 0)
            summary = json.loads(buf.getvalue())
            self.assertEqual(
                summary[0]["text_path"], os.path.join(tmp, "Presse", "Presse.md")
            )
            self.assertEqual(len(summary[0]["attachments"]), 2)
            for att in summary[0]["attachments"]:
                self.assertTrue(os.path.exists(att["path"]))


if __name__ == "__main__":
    unittest.main()