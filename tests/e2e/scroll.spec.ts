import { test, expect } from "./test-base.js";

// DESIGN.md, MOTION: a section link scrolls smoothly to its section and stops
// below the sticky header. Visitors who ask for less motion jump straight.

const position =
  "document.querySelector('#contact').getBoundingClientRect().top";

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("a header link scrolls gradually to its section", async ({ page }) => {
    await page.goto("/es/");
    const start = await page.evaluate<number>(position);
    await page
      .locator("header")
      .getByRole("link", { name: "Contacto" })
      .click();
    // Shortly after the click the page is on its way, not already there.
    await expect
      .poll(() => page.evaluate("window.scrollY"), { intervals: [16] })
      .toBeGreaterThan(0);
    expect(await page.evaluate<number>(position)).toBeGreaterThan(200);
    expect(start).toBeGreaterThan(1000);
    await expect(page.locator("#contact-heading")).toBeInViewport();
    await expect(page).toHaveURL(/#contact$/);
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("a header link jumps to its section", async ({ page }) => {
    await page.goto("/es/");
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
    await page
      .locator("header")
      .getByRole("link", { name: "Contacto" })
      .click();
    await expect(page.locator("#contact-heading")).toBeInViewport();
  });
});
