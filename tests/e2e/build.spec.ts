import { test, expect } from "./test-base.js";

// S13: the build calendar. The build reads `fixtures/github.json`, whose
// activity ends on 2026-03-31 and has one private repository.

const PRESSED = '#build button[aria-pressed="true"]';

test.describe("build calendar", () => {
  test("shows the totals and the last day with activity", async ({ page }) => {
    await page.goto("/es/");
    const section = page.locator("section#build");
    await expect(section).toContainText("139 en 2 repositorios");
    await expect(page.locator(PRESSED)).toHaveAccessibleName(
      "27 de marzo: 75 commits",
    );
  });

  test("never publishes a private repository", async ({ request }) => {
    for (const path of ["/es/", "/en/"]) {
      const html = await (await request.get(path)).text();
      expect(html).not.toContain("private-fixture-repo");
      expect(html).not.toContain("999");
    }
  });

  test("shows the detail of the chosen day", async ({ page }) => {
    await page.goto("/en/");
    const day = page.getByRole("button", { name: "March 20: 16 commits" });
    await day.click();
    await expect(day).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(PRESSED)).toHaveCount(1);
    const detail = page.locator("[data-build-detail]");
    await expect(detail).toHaveAttribute("aria-live", "polite");
    await expect(detail.getByRole("heading")).toHaveText(
      "Friday, March 20, 2026",
    );
    await expect(detail).toContainText("16 commits");
    await expect(detail.getByRole("listitem")).toHaveText([
      /portfolio\s*12 commits/,
      /homelab\s*4 commits/,
    ]);
    await expect(
      detail.getByRole("link", { name: "portfolio" }),
    ).toHaveAttribute("href", "https://github.com/JSisques/portfolio");
    await page.getByRole("button", { name: "March 31: 0 commits" }).click();
    await expect(detail).toContainText("No public commits");
    await expect(detail.getByRole("listitem")).toHaveCount(0);
  });

  test("moves by day and by week with the arrows, clamped", async ({
    page,
  }) => {
    await page.goto("/en/");
    const pressed = page.locator(PRESSED);
    await pressed.focus();
    for (const [key, name] of [
      ["ArrowLeft", "March 20: 16 commits"],
      ["ArrowDown", "March 21: 1 commit"],
      ["ArrowUp", "March 20: 16 commits"],
      ["ArrowRight", "March 27: 75 commits"],
      ["ArrowRight", "March 31: 0 commits"],
      ["ArrowDown", "March 31: 0 commits"],
    ] as const) {
      await page.keyboard.press(key);
      await expect(pressed).toHaveAccessibleName(name);
      await expect(pressed).toBeFocused();
    }
    await expect(page.locator('#build button[tabindex="0"]')).toHaveCount(1);
    await page.getByRole("button", { name: "April 1: 0 commits" }).click();
    await page.keyboard.press("ArrowLeft");
    await expect(pressed).toHaveAccessibleName("April 1: 0 commits");
  });

  test("scrolls inside its container, starting at the latest days", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/es/");
    const latest = page.getByRole("button", { name: "31 de marzo: 0 commits" });
    await latest.scrollIntoViewIfNeeded();
    const box = (await page.locator("[data-build-scroll]").boundingBox())!;
    const day = (await latest.boundingBox())!;
    expect(day.x + day.width).toBeLessThanOrEqual(box.x + box.width);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    const offset = await page
      .locator("[data-build-scroll]")
      .evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(offset).toBeGreaterThan(0);
  });

  test("lays the days out in seven Monday-first rows", async ({ page }) => {
    await page.goto("/en/");
    const box = async (name: string) =>
      (await page.getByRole("button", { name }).boundingBox())!;
    const monday = await box("March 23: 0 commits");
    const sunday = await box("March 29: 0 commits");
    const next = await box("March 30: 0 commits");
    expect(sunday.x).toBeCloseTo(monday.x, 0);
    expect(sunday.y).toBeGreaterThan(monday.y);
    expect(next.y).toBeCloseTo(monday.y, 0);
    expect(next.x).toBeGreaterThan(monday.x);
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("still shows the grid and the initial detail", async ({ page }) => {
      await page.goto("/es/");
      const section = page.locator("section#build");
      await expect(section.locator("button")).toHaveCount(365);
      await expect(section.locator("[data-build-detail]")).toContainText(
        "viernes, 27 de marzo de 2026",
      );
    });
  });
});
