import { type Page } from "@playwright/test";
import { test, expect } from "./test-base.js";

// Issue 43: the hero and every home section fill the area that the sticky
// header leaves visible, and grow when their content needs more.

const HERO = "main > div";
const SECTIONS = ["about", "projects", "build", "experience", "contact"];
const LAPTOPS = [
  { width: 1440, height: 780 },
  { width: 1280, height: 680 },
];
const VIEWPORTS = [
  ...LAPTOPS,
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];

async function box(page: Page, selector: string) {
  const rect = await page.locator(selector).first().boundingBox();
  expect(rect, `${selector} is not rendered`).not.toBeNull();
  return rect!;
}

for (const viewport of VIEWPORTS) {
  const size = `${viewport.width}x${viewport.height}`;

  test(`the hero and every section fill the screen at ${size}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/es/");
    const visible = viewport.height - (await box(page, "header")).height;
    for (const selector of [HERO, ...SECTIONS.map((id) => `#${id}`)]) {
      const { height } = await box(page, selector);
      expect(height, selector).toBeGreaterThanOrEqual(visible - 0.5);
    }
  });

  test(`a section link places its section below the header at ${size}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/es/");
    await page.evaluate("document.fonts.ready");
    const header = await box(page, "header");
    const menu = page.getByRole("button", { name: "Abrir menú" });
    for (const id of SECTIONS) {
      if (await menu.isVisible()) await menu.click();
      await page.locator(`header nav a[href="#${id}"]`).click();
      await expect
        .poll(async () =>
          Math.abs((await box(page, `#${id}`)).y - header.height),
        )
        .toBeLessThanOrEqual(1);
    }
  });
}

// ADR-0045: a short section does not look empty on a large screen.
for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
]) {
  test(`the about text takes over half the screen at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/es/");
    const heading = await box(page, "#about h2");
    const text = await box(page, "#about h2 + div");
    expect(text.y + text.height - heading.y).toBeGreaterThan(
      viewport.height / 2,
    );
  });
}

for (const viewport of [
  ...LAPTOPS,
  { width: 1024, height: 700 },
  { width: 1920, height: 1080 },
]) {
  for (const locale of ["es", "en"]) {
    test(`the ${locale} hero is whole and exact at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/${locale}/`);
      const hero = await box(page, HERO);
      expect(Math.abs(hero.y + hero.height - viewport.height)).toBeLessThan(1);
      for (const part of ["h1", "p", "a >> nth=0", "a >> nth=1", "img"]) {
        const { y, height } = await box(page, `${HERO} ${part}`);
        expect(y, part).toBeGreaterThanOrEqual(hero.y);
        expect(y + height, part).toBeLessThan(viewport.height);
      }
    });
  }
}

test("the name and the photo scale with the height", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es/");
  const tall = [await box(page, `${HERO} h1`), await box(page, `${HERO} img`)];
  await page.setViewportSize({ width: 1440, height: 620 });
  const short = [await box(page, `${HERO} h1`), await box(page, `${HERO} img`)];
  expect(short[0]!.height).toBeLessThan(tall[0]!.height);
  expect(short[1]!.height).toBeLessThan(tall[1]!.height);
});

// 200% zoom halves the CSS viewport; large text doubles the root font size.
for (const { name, viewport, fontSize } of [
  { name: "200% zoom", viewport: { width: 720, height: 390 }, fontSize: 16 },
  { name: "large text", viewport: { width: 1440, height: 780 }, fontSize: 32 },
  { name: "a short window", viewport: { width: 1280, height: 320 } },
  { name: "a small phone", viewport: { width: 320, height: 568 } },
]) {
  test(`nothing is cut with ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/es/");
    if (fontSize) {
      await page.evaluate(
        `document.documentElement.style.fontSize = "${fontSize}px"`,
      );
    }
    for (const selector of [HERO, ...SECTIONS.map((id) => `#${id}`)]) {
      const cut = await page.locator(selector).evaluate((root) => {
        const outer = root.getBoundingClientRect();
        return [...root.querySelectorAll("h1, h2, h3, p, a, img, form")]
          .filter((element) => {
            const { top, bottom } = element.getBoundingClientRect();
            return top < outer.top - 1 || bottom > outer.bottom + 1;
          })
          .map((element) => element.outerHTML.slice(0, 80));
      });
      expect(cut, selector).toEqual([]);
    }
  });
}
