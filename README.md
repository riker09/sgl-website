# SG Lagesbüttel — Website

Website des Sportvereins **SG Lagesbüttel**.  
Sport. Schießen. Gemeinsam.

> 🌐 Live: <https://sg-lagesbuettel.de/> (Staging: <https://static.sg-lagesbuettel.de/>)

---

## Stack

- [Hugo](https://gohugo.io/) (static site generator)
- [Tailwind CSS](https://tailwindcss.com/) (lokal gebautes CSS)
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

- [mise](https://mise.jdx.dev/) – verwaltet die Toolchain (Node, Hugo); nach dem Klonen einmal `mise install` ausführen

### Lokaler Start

```bash
mise install
npm ci
npm run build:css
hugo server
```

Die Seite ist dann unter <http://localhost:1313> erreichbar.
Bei Änderungen an Tailwind-Klassen parallel `npm run watch:css` ausführen.

### Build

```bash
npm run build
```

Die Ausgabe landet in `dist/`.

### Content hinzufügen

Neue Seiten erzeugen:

```bash
hugo new pages/neue-seite.md
hugo new kkv/neue-sportart.md
hugo new termin/2026/neuer-termin.md
```

Neue Seite auch in `tests/visual/pages.spec.ts` ergänzen (URL + Name),
dann Baseline erzeugen (siehe unten).

## Visual Regression Tests (Playwright)

Jeder Push wird automatisch gegen committete Referenz-Screenshots
(Baselines) verglichen; bei Abweichungen wird der Deploy blockiert.

Vor dem ersten Lauf die Seite bauen (mit Fixture-Seite via --buildDrafts):

```bash
npm ci
npm run build:test
```

```bash
npm run test:visual:docker   # Test in Podman-Image (empfohlen)
npm run test:visual:update   # Baselines bei beabsichtigter Änderung neu erzeugen
npm run report               # HTML-Report mit Diff-Ansicht öffnen
```

Wichtig:

- Baselines liegen in `tests/visual/*-snapshots/` und werden **mitgecommitet**.
- Baselines bei beabsichtigten Änderungen erneuern, vor dem Commit
  mit den bisherigen Bildern vergleichen und manuell freigeben.
- Fehlende Stylesheets oder nicht angewendete Tailwind-Utilities lassen
  die visuellen Tests auch beim Erneuern der Baselines fehlschlagen.
- Bei einem fehlgeschlagenen GitHub-Actions-Lauf enthält das Artefakt
  `playwright-report` den HTML-Bericht und die Screenshot-Vergleiche.
- Baselines nur im Podman-Image bzw. CI erzeugen — nie nativ am Host
  (Schrift-/AA-Unterschiede würden sonst in CI fälschlich rot schlagen).
- Bei einem Playwright-Image-Upgrade: Tag in `package.json` (Scripts) und
  `.github/workflows/deploy.yaml` gemeinsam anpassen, dann alle Baselines
  mit `--update-snapshots` neu erzeugen und separat committen.
- Dynamische Inhalte (Aktuelles/Termine auf der Startseite) werden für
  den Screenshot ausgeblendet, damit ihre Höhe den Vergleich nicht verschiebt.
  Vergangene Termine sind unter „Zuletzt stattgefunden“ immer sichtbar;
  die letzten beiden Tage werden als „Gestern“ und „Vorgestern“ angezeigt.
  Die Sektion selbst wird stattdessen über die Fixture-Seite geprüft:
  `/visual-fixture.html` rendert News & Termine mit Fixtures relativ zum
  festen Referenzdatum **14.12.2026** (Heute/Morgen/Übermorgen,
  Gestern/Vorgestern, ältere Termine und Hover-Zustand).
  Fixture-Daten und Datumslabels nutzen dasselbe Datum, damit tägliche
  Rebuilds die Screenshots nicht verändern — `draft: true`,
  nur im Test-Build (`npm run build:test`), nie auf Produktion.

## Deployment

Die Seite wird automatisch veröffentlicht via GitHub Actions auf  
<https://static.sg-lagesbüttel.de/>.

## Lizenz

© SG Lagesbüttel — Alle Rechte vorbehalten.
