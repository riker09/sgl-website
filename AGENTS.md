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
- `content/kkv/`: KKV (Kleinkaliberverein) specific shooting sports content
- `content/pages/`: General pages and information
- `content/sport/`: Sports-related content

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
