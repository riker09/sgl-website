import { test, expect } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173";

/** Functional smoke tests for the "Aktuelles" section (overview page + news
 *  items). Lives under tests/visual/ so the existing playwright config picks
 *  it up unchanged — but unlike pages.spec.ts it makes no pixel assertions:
 *  news content changes constantly, so only structure and link/image
 *  integrity are checked. */

test("archive: year headings and rows link to intact item pages", async ({
  page,
  request,
}) => {
  const res = await page.goto(`${BASE}/aktuelles.html`, { waitUntil: "load" });
  expect(res?.status(), "GET /aktuelles.html").toBe(200);

  // Grouped by year, newest year first
  const years = await page.locator("main h2").allTextContents();
  expect(years.length, "year groupings present").toBeGreaterThanOrEqual(1);
  for (const year of years) expect(year).toMatch(/^20\d{2}$/);

  // Every row resolves to an item page with an h1 and a back link,
  // and every image on those pages returns 200 (render-hook fallbacks
  // would point at unresolved paths → 404 here).
  const rows = page.locator("main a");
  const count = await rows.count();
  expect(count, "news rows present").toBeGreaterThanOrEqual(1);

  const seen = new Set<string>();
  for (let i = 0; i < count; i++) {
    const href = await rows.nth(i).getAttribute("href");
    expect(href, "row has href").not.toBeNull();
    expect(seen.has(href!), `duplicate row link: ${href}`).toBe(false);
    seen.add(href!);

    const itemUrl = new URL(href!, BASE).href;
    const item = await request.get(itemUrl);
    expect(item.status(), `GET ${href}`).toBe(200);
    const html = await item.text();
    expect(html, `${href} has h1`).toContain("<h1");
    // Attribute quotes may be stripped by hugo --minify in CI builds
    expect(html, `${href} links back to archive`).toMatch(
      /href=["']?\/aktuelles\.html["']?/,
    );

    const imgs = [
      ...html.matchAll(/<img\b[^>]*src=["']?([^"'\s>]+)/g),
    ].map((m) => m[1]);
    for (const src of imgs) {
      const img = await request.get(new URL(src, itemUrl).href);
      expect(img.status(), `GET ${href} → img ${src}`).toBe(200);
    }
  }
});

test("homepage links to the archive from headline and below the list", async ({
  page,
}) => {
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  const links = page.locator(`section#aktuelles a[href='/aktuelles.html']`);
  await expect(links).toHaveCount(2);
});
