# TODO

## Erledigt (2026-12-12, Migrations-Session)

- [x] Build repariert: home.html-Crash (`$g.Resources`-Fallback) entfernt; KKV-Bilder nach `assets/images/kkv/` verschoben, Render-Image-Hook für Markdown-Inhalte ergänzt
- [x] KKV-Kacheln zeigen jetzt Bilder; KKV-Seitenbilder verlinken korrekt (`/images/kkv/…` statt kaputter relativer Pfade)
- [x] Gesellschaftsspiele-Kachel ergänzt (eigene Sektion `#spiele` mit Kniffeln-Panel) — ersetzt das frühere 6er-Raster-Problem
- [x] Neue Seiten: Vorstand (geschäftsf. + Beiräte zusammengeführt, private Adressen entfernt), Dorfgemeinschaftshaus (mit Galerie)
- [x] Aktuelles-Block auf der Startseite (Jugendtreff gepinnt + 3 neueste Beiträge)
- [x] Sportverbund-Schwülper-Bereich mit Vereine/Angebote-Tabelle (ohne Google-Sheets-/E-Mail-Link)
- [x] ÜL-Team-Band (Suche nach Übungsleiter*innen SV + KKV)
- [x] Termine: kommende/vergangene Trennung — vergangene 90 Tage, max. 3, eingeklappt unter "Vergangene Termine"; täglicher Rebuild per Cron im Deploy-Workflow

## Sparte Sport (SV tiles)

- [ ] Tile-Bilder: nur Ballsport hat ein Foto; Fitness, Gesundheitssport, Kampfsport, Turnen, Walking fallen auf die Plain-Variante zurück
- [ ] Fehlende Kontakte: Kampfsport und Turnen haben leeres `contact` (keine ✉️-Zeile im Tile)

## Content pages

- [ ] Datenschutzerklärung — nummerierte Liste wird als römische Ziffern (I., II., …) gerendert wegen `ol { list-style: upper-roman }` in main.css; prüfen, ob arabische Ziffern (wie im Markdown) gewünscht sind

## Design & Build

- [ ] Heading-Drift: nicht gelayertes main.css überschreibt Tailwind-Utilities — Hero-`<h1>` rendert mit 3rem statt `text-8xl`, Sektions-`<h2>` mit 1.5rem statt `text-4xl`; entscheiden: main.css in `@layer base` legen oder aktuellen Look akzeptieren
- [ ] Tile-Markup zweifach dupliziert (SV/KKV in home.html) — bei Gelegenheit in ein Partial ziehen; Gesellschaftsspiele ist inzwischen eine statische Sektion ohne Tile-Markup
- [ ] Navigation wächst (10 Einträge) — bei weiteren Seiten ggf. gruppieren (Dropdown) oder Footer-Navigation ergänzen

## Branding

- [ ] Neues Logo für SG Lagesbüttel erstellen
