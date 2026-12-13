# Cutover-Plan: Hugo-Website live schalten

Ziel: `https://sg-lagesbuettel.de/` zeigt auf die neue Hugo-Website. Der
WordPress-Altstand wird auf dem Server gesichert (Verschieben aus dem
Web-Root). Die Staging-Subdomain `static.sg-lagesbuettel.de` bleibt bis auf
Weiteres bestehen.

## Ausgangslage (verifiziert am 13.12.2026)

| Hostname | Status |
|---|---|
| `sg-lagesbuettel.de` | WordPress 7.1.2, Apache, live (Ziel des Cutovers) |
| `www.sg-lagesbuettel.de` | 301 → ohne `www` (Hoster-Konfiguration, soll erhalten bleiben) |
| `static.sg-lagesbuettel.de` | Neue Hugo-Website, bereits live (Staging) |

- Alle drei Hostnamen zeigen auf denselben Server (IONOS/1&1) →
  Cutover per Docroot-Wechsel im Hosting-Panel, **keine DNS-Änderung nötig**.
- Deploy läuft über GitHub Actions (`.github/workflows/deploy.yaml`):
  Visual-Tests → `hugo --minify` → SFTP-Upload (`sync: full`, `remote-path: /`)
  in das Verzeichnis, das `static.` bedient.
- ⚠️ ~~**Bekannter Bug:** `hugo.yaml` und `README.md` verwenden die
  Umlaut-Schreibweise `sg-lagesbüttel.de`~~ — in Phase 0 korrigiert;
  registrierte Domain ist `sg-lagesbuettel.de` (mit „ue").

## Phase 0 — Vorbereitung (Repository, kein Live-Impact) — ✅ erledigt

- [x] `hugo.yaml`: `baseURL` → `https://sg-lagesbuettel.de/`
- [x] `README.md`: Live-Link korrigiert (`ue`-Schreibweise, Staging-Link ergänzt)
- [x] `404.html` ergänzt (`layouts/404.html`), inkl. `static/.htaccess`
      mit `ErrorDocument 404 /404.html` (Apache liefert sonst keine eigene 404)
- [x] `robots.txt` ergänzt (`static/robots.txt`) mit `Sitemap:`-Verweis auf
      `https://sg-lagesbuettel.de/sitemap.xml`
- [x] Content-Freeze: keine Inhaltsänderungen mehr bis Phase 3 abgeschlossen

## Phase 1 — Backup Altstand — ÜBERSPRUNGEN (Entscheidung 13.12.2026)

Die Domain `sg-lagesbuettel.de` wird im Hoster-Panel direkt auf das
Verzeichnis zeigt, das der Deploy-Workflow bereits bedient (=
das `static.`-Docroot). Die WordPress-Dateien und die Datenbank bleiben
unverändert an Ort und Stelle. Die Altseite bleibt damit physisch erhalten;
ein Re-Import wäre jederzeit über die Panel-Einstellung möglich.

## Phase 2 — Deployment mit finaler baseURL (vor dem Docroot-Wechsel)

- [x] `hugo.yaml`-Änderung pushen → CI läuft automatisch (Build, Visual
      Tests, Deploy nach `static.`)
- [ ] Prüfride auf `https://static.sg-lagesbuettel.de/`:
      - Startseite, alle Navigationsseiten, Downloads, Impressum/Datenschutz
      - `sitemap.xml` und `/index.xml` zeigen auf `sg-lagesbuettel.de`
      - Mobilansicht, Browser-Konsole fehlerfrei
- [ ] Hinweis: `sync: full` löscht remote Dateien, die lokal nicht
      existieren. Solange `remote-path: /` unverändert bleibt, ist das
      unkritisch (Ziel = `static.`-Docroot mit Hugo-Dateien).

## Phase 3 — Cutover (kurzes Fenster, nur Hoster-Panel)

- [ ] IONOS-Panel: Zielverzeichnis der Domain `sg-lagesbuettel.de` auf den
      bisherigen `static.`-Docroot umstellen.
- [ ] Sicherstellen, dass die `www` → ohne-`www`-Weiterleitung (301)
      weiterhin greift (Domain-Einstellung, nicht Docroot-abhängig).
- [ ] TLS-Zertifikat für `sg-lagesbuettel.de` prüfen (bei IONOS i. d. R.
      automatisch); danach Smoke-Tests:
      - `https://sg-lagesbuettel.de/` → neue Startseite
      - eine Unterseite, ein Download, eine 404-URL
      - `https://www.sg-lagesbuettel.de/` → 301 auf Apex, Zertifikat ok
- [ ] Rollback-Pfad offen halten: `static.` läuft unverändert weiter;
      Rückwechsel im Panel + WP-Dateien zurückverschieben = vollständige
      Wiederherstellung.

## Phase 4 — Nacharbeit

- [ ] Deploy-Workflow: `remote-path` bleibt unverändert (Zielverzeichnis ist
      dasselbe). Einmal manuell via `workflow_dispatch` ausführen und
      verifizieren, dass die Pipeline auf die jetzt live geschaltete Domain
      deployt.
- [ ] `static.sg-lagesbuettel.de` → 301 auf `sg-lagesbuettel.de`
      umleiten, z. B. per `.htaccess` im gemeinsamen Docroot:
      ```apacheconf
      RewriteEngine On
      RewriteCond %{HTTP_HOST} ^static\.sg-lagesbuettel\.de$ [NC]
      RewriteRule ^(.*)$ https://sg-lagesbuettel.de/$1 [R=301,L]
      ```
      (Alternativ `static.` vorerst als Staging behalten — Canonical-URLs
      zeigen bereits auf die Hauptdomain, Dubletten-Risiko ist gering.)
- [ ] Google Search Console: Property `https://sg-lagesbuettel.de/`
      bestätigen, neue Sitemap einreichen; ggf. WP-Alt-Sitemaps aus der
      GSC-Historie beobachten
- [ ] Beobachtungsphase 1–2 Wochen: 404-Fehler, Crawling, externe Links
      (Vereinsverzeichnisse, verbände) stichprobenartig prüfen
- [ ] Alt-Backup: nach ~4 Wochen wp-content.zip/DB-Dump archivieren oder
      löschen, wenn kein Bedarf mehr besteht

## Risiken & Hinweise

- **`sync: full` ist destruktiv**: Löscht auf dem Ziel-Server alles, was
  nicht im Build vorhanden ist. Niemals gegen das WordPress-Docroot laufen
  lassen, bevor die WP-Dateien verschoben sind.
- **baseURL-Schreibweise**: Domain exakt so verwenden, wie sie registriert
  ist (`sg-lagesbuettel.de`). Vor dem Push einmal im Hoster-Panel gegenprüfen.
- **Werkzeug-Parität**: Hugo-Version lokal (mise) = CI (0.172.2) — nicht
  ändern, solange der Cutover läuft.
- **Tages-Cron** im Deploy-Workflow läuft weiter und deployt weiterhin in
  dasselbe Verzeichnis — nach dem Docroot-Wechsel versorgt er automatisch
  die Live-Domain mit frischen Terminen.
