import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173";

/** Visual regression against committed baselines — for pages with *stable*
 *  content only. News (content/aktuelles) changes constantly and is covered
 *  functionally by smoke.spec.ts instead; same rationale as the omitted
 *  section on the home page below.
 *  content/sport, /kkv, /spiele, /termin are front-matter data sources for
 *  home panels/rows; their auto-generated standalone pages are orphans
 *  (empty h1 + chrome) → not tested.
 *  Die Sektion selbst (News + Termine) wird separat gegen die Fixture-Seite
 *  getestet (siehe unten) — dort liefern Dict-Fixtures mit festem Referenzdatum
 *  deterministisches Rendering ohne Content- oder Build-Zeit-Abhängigkeit. */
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

/** Fixtur-Seite: nur im Test-Build (npm run build:test → hugo --buildDrafts)
 *  gerendert, auf Produktion nie ausgespielt (draft: true). */
const FIXTURE_URL = "/visual-fixture.html";

async function gotoFixture(page: Page) {
  const resp = await page.goto(`${BASE}${FIXTURE_URL}`, { waitUntil: "networkidle" });
  if (resp?.status() === 404) {
    test.skip(true, "Fixture-Seite fehlt im Build — npm run build:test ausführen");
  }
}

/** Fehlende Stylesheets oder nicht angewendete Tailwind-Utilities lassen
 *  auch das Erneuern der Baselines fehlschlagen — bewusst hart prüfen. */
async function expectTailwindApplied(page: Page) {
  for (const href of ["/css/tailwind.generated.css", "/css/main.css"]) {
    const stylesheet = page.locator(`link[rel="stylesheet"][href="${href}"]`);
    await expect(stylesheet, `Stylesheet ${href} is present`).toHaveCount(1);
    await expect.poll(
      () => stylesheet.evaluate((link) =>
        link instanceof HTMLLinkElement && link.sheet !== null && link.sheet.cssRules.length > 0
      ),
      { message: `Stylesheet ${href} is loaded`, timeout: 3000 },
    ).toBe(true);
  }
  await expect(page.locator("nav").first(), "Tailwind utilities are applied")
    .toHaveCSS("display", "flex", { timeout: 3000 });
  await expect(page.locator("#mobile-menu"), "Tailwind visibility is applied")
    .toHaveCSS("display", "none", { timeout: 3000 });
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
    await expectTailwindApplied(page);
    if (path === "/")
      await page.addStyleTag({ content: "section#aktuelles { display: none !important; }" });
    await scrollThrough(page);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
    });
  });
}

/** Expandierter Sport-Card-Panel (Ballsport ist nach Weight die erste Karte
 *  in #sv). Element-Screenshot des Panels statt fullPage → unabhängig vom
 *  News-Bestand. Nur eine Karte kann gleichzeitig offen sein (main.js
 *  schließt die anderen beim Öffnen) → deterministisch. */
test("visual: home sport card expanded", async ({ page }) => {
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await expectTailwindApplied(page);
  const toggle = page.locator("#sv .sport-card-toggle").first();
  await toggle.click();
  const panel = page.locator("#panel-sport-ballsport");
  await expect(panel).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  // Lazy-Bilder im Panel laden, damit die Baselines vollständig sind.
  await scrollThrough(page);
  await expect(panel).toHaveScreenshot("sport-panel-expanded.png", {
    animations: "disabled",
  });
});

test("visual: fixture aktuelles & termine", async ({ page }) => {
  await gotoFixture(page);
  await expectTailwindApplied(page);
  await expect(page.locator("#aktuelles a > span.shrink-0")).toHaveText([
    "Sa. 12.12.26",
    "Sa. 05.12.26",
    "Sa. 28.11.26",
    "Sa. 21.11.26",
  ]);
  await expect(page.locator("#kommende-termine .item .shrink-0")).toHaveText([
    "Heute",
    "Morgen",
    "Übermorgen",
    "Do. 17.12.26",
    "Mi. 13.01.27",
  ]);
  await expect(page.getByRole("heading", { name: "Zuletzt stattgefunden" })).toBeVisible();
  await expect(page.locator("#termine details")).toHaveCount(0);
  const pastDates = page.locator("#vergangene-termine .shrink-0");
  await expect(pastDates).toHaveText([
    "Gestern",
    "Vorgestern",
    "Sa. 14.11.26",
  ]);
  const upcomingDateRight = await page.locator("#kommende-termine .item .shrink-0").first()
    .evaluate((element) => element.getBoundingClientRect().right);
  for (const date of await pastDates.all()) {
    await expect(date).toBeVisible();
    expect(await date.evaluate((element) => element.getBoundingClientRect().right))
      .toBeCloseTo(upcomingDateRight, 0);
  }
  await scrollThrough(page);
  await expect(page).toHaveScreenshot("fixture-aktuelles-termine.png", {
    fullPage: true,
  });
});

test("visual: termin-row hover (fixture)", async ({ page }) => {
  await gotoFixture(page);
  await expectTailwindApplied(page);
  const row = page.locator("#termine .item .cursor-pointer").first();
  await row.hover();
  // Der Mauszeiger selbst wird nicht mitgerendert; animations: "disabled"
  // (playwright.config) überspringt die Transition → Endzustand, deterministisch.
  // group-hover greift, weil .hover() auf der .group-Zeile (cursor-pointer) landet.
  await expect(row).toHaveScreenshot("termin-row-hover.png");
});
