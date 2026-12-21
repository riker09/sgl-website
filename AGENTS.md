# Agents

This repository contains a Hugo-based website for SG Lagesbüttel, a joint sports and shooting club. KKV is short for Kleinkaliberverein, a generic abbreviation for small caliber shooting club. The site contains content about various shooting sports, club activities, and organizational details.

## Content Structure

### Shooting Sports Content
- **KKV (Kleinkaliberverein)**: Content about small caliber shooting activities
  - Blasrohr (Blowpipe shooting)
  - Bogenschiessen (Archery)
  - Dart (Darts)
  - Kleinkaliber (Small caliber shooting)
  - Luft- und Scatt (Air and Scatt shooting)
  - Sportpistole (Sport pistol)

### Pages
- **Pages**: General information pages
  - Datenschutz (Privacy Policy)
  - Downloads
  - Hallenbelegungsplan (Hall Booking Plan)
  - Impressum (Imprint)
  - Wir über uns (About Us)

### Sports Content
- **Sport**: General sports content
  - Ballsport (Ball sports)
  - Fitness

## File Organization

### Content Files
- `content/aktuelles/`: News posts, organized in year folders (see "Aktuelles Posts" below)
- `content/kkv/`: KKV (Kleinkaliberverein) specific shooting sports content
- `content/pages/`: General pages and information
- `content/sport/`: Sports-related content

### Aktuelles Posts

Posts live in year folders: `content/aktuelles/<year>/<YYYY-MM-DD-slug>.md`
(create with `hugo new aktuelles/<year>/<YYYY-MM-DD-slug>.md`; the archetype
fills in title/slug). Images live in the assets tree, mirroring the post's
year folder, named after the post and keeping a descriptive suffix when
there is one:

- `content/aktuelles/2025/2025-11-22-drk-40-jahre.md` →
  `assets/images/aktuelles/2025/2025-11-22-drk-40-jahre.jpg`
- `content/aktuelles/2026/2026-12-18-jugendweihnachtsfeier-2026.md` →
  `...-schwarzlicht.jpg`, `...-pizza.jpg`, `...-tanzgruppe.jpg`

Markdown references use the asset path
(`![alt](images/aktuelles/2025/2025-11-22-drk-40-jahre.jpg)`); the image
render hook resolves it against `assets/` and optimizes aktuelles images
at build time: WebP (q80), downscaled to fit within 1600x2400, never
upscaled. The gallery shortcode serves 640x480 (q75) thumbs plus a
1600x2400 (q80) modal image. Other sections keep their original files
(visual regression baselines). Keeping aktuelles images in the assets
tree is what makes this processing available. Post URLs are unaffected
by the year folders (`permalinks` in `hugo.yaml`).

### Layouts
- `layouts/`: Hugo templates and partials
- `layouts/_partials/`: Reusable HTML components
- `layouts/_shortcodes/`: Shortcode definitions
- `layouts/baseof.html`: Base template
- `layouts/home.html`: Home page template
- `layouts/page.html`: Page template

### Assets
- `assets/`: Static assets like CSS, JavaScript, and images
- `static/`: Static files that are copied directly to the public directory

## Helper Scripts

### Email extraction (`scripts/extract_email.py`)

Extracts `.eml` files (press reports, staged in `.temp/`, gitignored) and writes the content into a folder named after the email, next to the source file:

- `<stem>/<stem>.md` — the text body as Markdown (UTF-8); HTML-only emails are converted to Markdown (headings, bold/italic, links, lists, images with http(s) URLs)
- `<stem>/` — attachments, using their original filenames (duplicate names get `-2`, `-3`, ... suffixes)

Re-running overwrites previous output. Turning an email into an `aktuelles` post (markdown in `content/aktuelles/<year>/`, images in `assets/images/aktuelles/<year>/`, see "Aktuelles Posts" above) remains a separate, manual step.

- Run: `mise run extract-email -- .temp/REPORT.eml` (or directly: `python3 scripts/extract_email.py [--json] FILE.eml ...`)
- Inputs: one or more `.eml` paths, globs, or a directory containing `*.eml` files
- `--json`: prints a JSON summary (paths + metadata) to stdout; files are still written
- Tests (stdlib only, synthetic emails): `python3 scripts/tests/test_extract_email.py`

## Hugo Configuration
- `hugo.yaml`: Hugo configuration file
- `.gitignore`: Git ignore rules
- `README.md`: Project documentation

## Key Features
- Multi-page website structure
- Responsive design
- Content management for shooting sports activities
- Club information and organizational details
- Privacy policy and legal information

## Conventional Commits

This project uses [conventional commits](https://www.conventionalcommits.org/) for commit messages. Please follow this format when making commits:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Examples:
- `fix: correct video spacing in Judo article`
- `docs: update AGENTS.md with conventional commit guidelines`
- `style: improve whitespace around video elements`

Types:
- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that do not affect the meaning of the code
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `test`: Adding missing tests or correcting existing tests
- `chore`: Changes to the build process or auxiliary tools and libraries
