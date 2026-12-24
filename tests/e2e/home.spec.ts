import { type Page } from "@playwright/test";
import { test, expect } from "./test-base.js";
import AxeBuilder from "@axe-core/playwright";
import { t } from "../../src/i18n/ui.js";

// ADR-0016, ADR-0023: e2e tests - run against the built site and
// check accessibility with axe-core WCAG tags.
//
// ADR-0026: locale-prefixed routes; the root redirects to /es/.

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const MOBILE_VIEWPORT = { width: 320, height: 640 };

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations).toEqual([]);
}

test.describe("home page", () => {
  test("the root redirects to the Spanish home", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  // ADR-0028: the accessibility audit runs in both light and dark themes.
  for (const scheme of ["light", "dark"] as const) {
    test.describe(`${scheme} theme`, () => {
      test.use({ colorScheme: scheme });

      for (const locale of ["es", "en"] as const) {
        test(`${locale} home passes accessibility audit in ${scheme} theme`, async ({
          page,
        }) => {
          await page.goto(`/${locale}/`);
          await expect(page.locator("html")).toHaveAttribute(
            "data-theme",
            scheme,
          );
          await expectNoAxeViolations(page);
        });

        // One repository, several, and one with a screenshot.
        for (const slug of ["homelab", "typescript-kits", "portfolio"]) {
          test(`${locale} ${slug} page passes accessibility audit in ${scheme} theme`, async ({
            page,
          }) => {
            await page.goto(`/${locale}/projects/${slug}/`);
            await expectNoAxeViolations(page);
          });
        }
      }
    });
  }

  test("language switcher switches locale and back", async ({ page }) => {
    await page.goto("/es/");
    await page.getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await page.getByRole("link", { name: "Español" }).click();
    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
  });

  // The hero fits the first screen on desktop: the name, the headline, and
  // both actions are in view without scrolling, centered next to the photo.
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 1855, height: 900 },
  ]) {
    test(`hero fits the first screen at ${viewport.width}x${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto("/es/");
      for (const name of ["Escríbeme", "Descargar CV (PDF)"]) {
        const box = await page
          .getByRole("link", { name, exact: true })
          .boundingBox();
        expect(box, `${name} is not rendered`).not.toBeNull();
        expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
      }
      const photo = await page
        .locator("[data-photo-placeholder], main picture img")
        .first()
        .boundingBox();
      expect(photo).not.toBeNull();
      expect(photo!.y + photo!.height).toBeLessThanOrEqual(viewport.height);
    });
  }

  for (const path of ["/es/", "/en/", "/es/projects/homelab/"]) {
    test(`${path} has no horizontal overflow at 320px`, async ({ page }) => {
      await page.setViewportSize(MOBILE_VIEWPORT);
      await page.goto(path);
      const scrollWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(scrollWidth).toBeLessThanOrEqual(MOBILE_VIEWPORT.width);
    });
  }

  // S5: both hero buttons share one row at every width.
  for (const locale of ["es", "en"] as const) {
    for (const width of [320, 390, 768, 1440]) {
      test(`${locale} hero buttons share one row at ${width}px`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${locale}/`);
        const boxes = [];
        for (const name of [t(locale, "heroContact"), t(locale, "heroCv")]) {
          const link = page.getByRole("link", { name, exact: true });
          boxes.push((await link.boundingBox())!);
        }
        const [first, second] = boxes as [(typeof boxes)[0], (typeof boxes)[0]];
        expect(second.y).toBe(first.y);
        expect(second.x).toBeGreaterThan(first.x + first.width);
        expect(second.x + second.width).toBeLessThanOrEqual(width);
      });
    }
  }

  // The header links follow the order of the sections.
  test("lists the sections in page order", async ({ page }) => {
    await page.goto("/es/");
    const ids = await page
      .locator("main section")
      .evaluateAll((sections) => sections.map((section) => `#${section.id}`));
    expect(ids).toEqual([
      "#about",
      "#projects",
      "#build",
      "#experience",
      "#contact",
    ]);
    const hrefs = await page
      .locator("header nav a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(hrefs).toEqual(ids);
  });

  test("header interactive elements are at least 44px tap targets", async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_VIEWPORT);
    await page.goto("/es/");
    // Section anchors are hidden below md; hidden elements are not targets.
    const boxes = await page.$$eval("header a, header button", (els) =>
      els
        .filter((el) => el.checkVisibility())
        .map((el) => {
          const rect = el.getBoundingClientRect();
          return { width: rect.width, height: rect.height };
        }),
    );
    expect(boxes.length).toBeGreaterThan(0);
    for (const box of boxes) {
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  });
});
