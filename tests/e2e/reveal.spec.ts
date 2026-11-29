import { test, expect } from "./test-base.js";

// ADR-0039 (MOTION 2): blocks below the fold wait hidden until they enter the
// viewport, then reveal once. Content in view on load and visitors who prefer
// reduced motion never get hidden content.

const PENDING = "[data-reveal-pending]";

test.describe("with motion allowed", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("reveals a block below the fold once it is scrolled into view", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/es/");
    const row = page.locator("section#projects li").first();
    await expect(row).toHaveAttribute("data-reveal-pending", "");
    await row.scrollIntoViewIfNeeded();
    await expect(row).not.toHaveAttribute("data-reveal-pending", "");
  });

  test("never hides what is in view on load", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/es/");
    const hidden = await page.$$eval(PENDING, (els) =>
      els.filter((el) => el.getBoundingClientRect().top < window.innerHeight),
    );
    expect(hidden).toHaveLength(0);
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("hides nothing", async ({ page }) => {
    await page.goto("/es/");
    await expect(page.locator(PENDING)).toHaveCount(0);
  });
});
