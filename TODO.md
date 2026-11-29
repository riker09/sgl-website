# TODO

## Sparte Sport (SV tiles)

- [ ] Gesellschaftsspiele — noch kein Tile; 7. Angebot passt nicht ins 6er-Raster (3×2), Placement klären (zusätzliche Karte, „Weitere Angebote"-Liste, …)
- [ ] Tile-Bilder: nur Ballsport hat ein Foto; Fitness, Gesundheitssport, Kampfsport, Turnen, Walking fallen auf die Plain-Variante zurück
- [ ] Fehlende Kontakte: Kampfsport und Turnen haben leeres `contact` (keine ✉️-Zeile im Tile)

## Content pages

- [ ] Datenschutzerklärung — nummerierte Liste wird als römische Ziffern (I., II., …) gerendert wegen `ol { list-style: upper-roman }` in main.css; prüfen, ob arabische Ziffern (wie im Markdown) gewünscht sind

## Design & Build

- [ ] Heading-Drift: nicht gelayertes main.css überschreibt Tailwind-Utilities — Hero-`<h1>` rendert mit 3rem statt `text-8xl`, Sektions-`<h2>` mit 1.5rem statt `text-4xl`; entscheiden: main.css in `@layer base` legen oder aktuellen Look akzeptieren

## Deployment

- [ ] Deploy ausstehend: aktuelle Fixes (External-Link-Icon, Zeiten-Liste, Card-Overflow) sind noch nicht auf der Live-Site — Workflow läuft nur per manuellem `workflow_dispatch`
- [ ] Auto-Deploy: auf Push nach main auslösen, statt nur manuell triggern

## Branding

- [ ] Neues Logo für SG Lagesbüttel erstellen
