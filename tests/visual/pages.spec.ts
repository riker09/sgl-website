import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173";

/** Visual regression against committed baselines — for pages with *stable*
 *  content only. News (content/aktuelles) changes constantly and is covered
 *  functionally by smoke.spec.ts instead; same rationale as the masked
 *  section on the home page below.
 *  content/sport, /kkv, /spiele, /termin are front-matter data sources for
 *  home panels/rows; their auto-generated standalone pages are orphans
 *  (empty h1 + chrome) → not tested. */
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
];

/** Regions whose *content* changes over time (Termine status, news)
 *  must not fail pixel comparison — layout around them still is checked. */
function masksFor(page: Page, url: string) {
  if (url === "/") return [page.locator("section#aktuelles")];
  return [];
}

/** fullPage capture doesn't reliably trigger native lazy loading below the
 *  viewport → scroll through the page first so every image is loaded, then
 *  capture. Keeps baselines representative of what users actually see. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      let y = 0;
      const step = () => {
        y += window.innerHeight;
        window.scrollTo(0, y);
        if (y < document.body.scrollHeight) window.setTimeout(step, 100);
        else resolve();
      };
      step();
    });
  });
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.scrollTo(0, 0));
}

for (const [path, name] of PAGES) {
  test(`visual: ${name}`, async ({ page }) => {
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    await scrollThrough(page);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      mask: masksFor(page, path),
    });
  });
}
