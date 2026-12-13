import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173";

/** [URL, baseline name] — only pages that are actually linked somewhere
 *  (link-graph check 2026-12-13). content/sport, /kkv, /spiele, /termin are
 *  front-matter data sources for home panels/rows; their auto-generated
 *  standalone pages are orphans (empty h1 + chrome) → not tested. */
const PAGES: Array<[string, string]> = [
  ["/", "home"],
  ["/impressum.html", "impressum"],
  ["/datenschutz.html", "datenschutz"],
  ["/vorstand.html", "vorstand"],
  ["/wir-ueber-uns.html", "wir-ueber-uns"],
  ["/dorfgemeinschaftshaus.html", "dorfgemeinschaftshaus"],
  ["/downloads.html", "downloads"],
  ["/hallenbelegungsplan.html", "hallenbelegungsplan"],
  ["/sportverbund-schwuelper.html", "sportverbund-schwuelper"],
  ["/aktuelles.html", "aktuelles-archiv"],
  ["/aktuelles/2026-12-13-neue-website.html", "aktuelles-neue-website"],
  ["/aktuelles/2026-11-24-vereinskleidung.html", "aktuelles-vereinskleidung"],
  ["/aktuelles/2025-12-06-adventssingen.html", "aktuelles-adventssingen"],
  ["/aktuelles/2026-01-10-weihnachtsbaeume.html", "aktuelles-weihnachtsbaeume"],
  ["/aktuelles/2026-04-04-osterfeuer.html", "aktuelles-osterfeuer"],
  ["/aktuelles/2026-05-31-jugendtreff.html", "aktuelles-jugendtreff"],
];

/** Regions whose *content* changes over time (Termine status, news)
 *  must not fail pixel comparison — layout around them still is checked. */
function masksFor(page: Page, url: string) {
  if (url === "/") return [page.locator("section#aktuelles")];
  return [];
}

for (const [path, name] of PAGES) {
  test(`visual: ${name}`, async ({ page }) => {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      mask: masksFor(page, path),
    });
  });
}
