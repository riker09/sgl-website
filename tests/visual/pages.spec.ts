import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173";

/** [URL, baseline name] — kept in URL order for easy diffing. */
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
  ["/aktuelles/2025-11-22-drk-40-jahre.html", "aktuelles-drk-40-jahre"],
  ["/aktuelles/2025-12-06-adventssingen.html", "aktuelles-adventssingen"],
  ["/aktuelles/2026-01-10-weihnachtsbaeume.html", "aktuelles-weihnachtsbaeume"],
  ["/aktuelles/2026-04-04-osterfeuer.html", "aktuelles-osterfeuer"],
  ["/aktuelles/2026-05-31-jugendtreff.html", "aktuelles-jugendtreff"],
  ["/kkv/blasrohr.html", "kkv-blasrohr"],
  ["/kkv/bogenschiessen.html", "kkv-bogenschiessen"],
  ["/kkv/dart.html", "kkv-dart"],
  ["/kkv/kleinkaliber.html", "kkv-kleinkaliber"],
  ["/kkv/luft-und-scatt.html", "kkv-luft-und-scatt"],
  ["/kkv/sportpistole.html", "kkv-sportpistole"],
  ["/sport/ballsport.html", "sport-ballsport"],
  ["/sport/fitness.html", "sport-fitness"],
  ["/sport/gesundheitssport.html", "sport-gesundheitssport"],
  ["/sport/kampfsport.html", "sport-kampfsport"],
  ["/sport/turnen.html", "sport-turnen"],
  ["/sport/walking.html", "sport-walking"],
  ["/spiele/gesellschaftsspiele.html", "spiele-gesellschaftsspiele"],
  ["/termin/2026/adventssingen.html", "termin-adventssingen"],
  ["/termin/2026/pflegearbeiten.html", "termin-pflegearbeiten"],
  ["/termin/2026/rueckmeldung-jubilaeum.html", "termin-rueckmeldung-jubilaeum"],
  ["/termin/2026/weihnachtsfeier-jugend.html", "termin-weihnachtsfeier-jugend"],
  ["/termin/2026/weihnachtsschiessen.html", "termin-weihnachtsschiessen"],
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
