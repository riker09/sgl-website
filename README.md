# SG Lagesbüttel — Website

Website des Sportvereins **SG Lagesbüttel**.  
Sport. Schießen. Gemeinsam.

> 🌐 Live: <https://static.sg-lagesbüttel.de/>

---

## Stack

- [Hugo](https://gohugo.io/) (static site generator)
- Custom Go templates & shortcodes
- Minimal custom CSS/JS

## Struktur

```
hugo.yaml          – Konfiguration
archetypes/        – Vorlagen für neue Inhalte
assets/            – Nicht-templatede Assets (Fonts, etc.)
content/           – Inhaltsebenen (Markdown, Bilder)
  pages/           – Statische Seiten (Impressum, Datenschutz, …)
  kkv/             – Sparte KKV (Schießsport)
  termin/          – Termine & Events
dist/              – Baute Ausgabe (build artifacts)
layouts/           – Hugo Templates
  _partials/       – Wiederverwendbare Template-Teile
  _shortcodes/     – Hugo Shortcodes
public/            – Lokale Testausgabe
static/            – Statische Dateien (CSS, JS, Bilder, Logo)
```

## Inhalte

Die Website umfasst zwei Hauptsportarten:

| Sparte | Bereich |
|--------|---------|
| **KKV-Lagesbüttel** | Schießsport (Luftgewehr, Luftpistole, Scatt, Kleinkaliber, Sportpistole, Bogenschießen, Blasrohr, Dart) |
| **SV-Lagesbüttel** | Allgemeiner Sport (Kinder- & Jugendturnen, Gesundheitssport, Fitness, Ballsport, Kampfsport, Walking, Gesellschaftsspiele) |

Siehe auch `ANGEBOTE.md` für die vollständige Übersicht.

## Entwicklung

### Voraussetzungen

- [Hugo Extended](https://gohugo.io/installation/) (Version ≥ 0.120)

### Lokaler Start

```bash
hugo server
```

Die Seite ist dann unter <http://localhost:1313> erreichbar.

### Build

```bash
hugo
```

Die Ausgabe landet in `dist/`.

### Content hinzufügen

Neue Seiten erzeugen:

```bash
hugo new pages/neue-seite.md
hugo new kkv/neue-sportart.md
hugo new termin/2026/neuer-termin.md
```

## Deployment

Die Seite wird automatisch veröffentlicht via GitHub Actions auf  
<https://static.sg-lagesbüttel.de/>.

## Lizenz

© SG Lagesbüttel — Alle Rechte vorbehalten.
