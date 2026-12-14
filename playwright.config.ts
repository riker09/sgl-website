import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/visual",
  // CI defaults to "dot" (no HTML report) → set explicitly so failed runs
  // always produce playwright-report/ (+ diffs in test-results/).
  reporter: [["list"], ["html", { open: "never" }]],
  // Baselines live next to the spec; committed to git.
  // → tests/visual/pages.spec.ts-snapshots/desktop-home.png
  snapshotPathTemplate: "{testDir}/{testFileName}-snapshots/{projectName}-{arg}{ext}",
  // Render must be deterministic: no animation frames.
  expect: { toHaveScreenshot: { animations: "disabled" } },
  webServer: {
    command: "node tests/visual/serve.mjs",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
  },
  projects: [
    {
      name: "desktop",
      use: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
    },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 },
    },
  ],
});
