import { test, expect } from "./test-base.js";
import fixture from "./fixtures/github.json" with { type: "json" };
import { featuredProjects } from "../../src/projects/featured.js";

// Issue #10: featured projects render with GitHub data and the local
// narrative in both locales. The build reads `fixtures/github.json`
// (ADR-0036), so no test calls the real GitHub API.

const LOCALES = ["es", "en"] as const;
// The grouped project leads the section (ADR-0044); the rest are columns.
const FEATURED = featuredProjects.filter(
  (project) => typeof project === "string",
) as (keyof typeof fixture & `JSisques/${string}`)[];
const KITS = ["ddd-kit", "nestjs-kit", "react-kit"] as const;
const DECISION = {
  es: [
    "Por qué elegí Astro",
    "Por qué cada lanzamiento tiene su fila",
    "Por qué se despliega desde dentro de casa",
  ],
  en: [
    "Why I chose Astro",
    "Why each launch gets its own row",
    "Why it deploys from inside my home",
  ],
};

for (const locale of LOCALES) {
  test.describe(`${locale} projects`, () => {
    test("leads with the kits and their three repositories", async ({
      page,
    }) => {
      await page.goto(`/${locale}/`);
      const lead = page.locator("section#projects > article");
      await expect(lead.getByRole("heading", { level: 3 })).toBeVisible();
      await expect(
        lead.locator(`h3 a[href="/${locale}/projects/typescript-kits/"]`),
      ).toBeVisible();
      // The language they share and the latest of their updates.
      await expect(
        lead.locator('time[datetime="2026-03-25T10:00:00Z"]'),
      ).toBeVisible();
      await expect(lead).toContainText("TypeScript");
      for (const [index, name] of KITS.entries()) {
        await expect(
          lead.locator("li").nth(index).locator("a"),
        ).toHaveAttribute("href", fixture[`JSisques/${name}`].url);
      }
      const leadBox = await lead.boundingBox();
      const columns = await page.locator("section#projects > ul").boundingBox();
      expect(leadBox!.y + leadBox!.height).toBeLessThanOrEqual(columns!.y);
    });

    test("renders every featured project in order with its GitHub data", async ({
      page,
    }) => {
      await page.goto(`/${locale}/`);
      const section = page.locator("section#projects");
      await expect(section).toBeVisible();
      await expect(section.getByRole("heading", { level: 2 })).toBeVisible();

      const items = section.locator(":scope > ul > li");
      await expect(items).toHaveCount(FEATURED.length);

      for (const [index, repository] of FEATURED.entries()) {
        const data = fixture[repository];
        const item = items.nth(index);
        await expect(item.getByRole("heading", { level: 3 })).toBeVisible();
        await expect(
          item.locator(`time[datetime="${data.updatedAt}"]`),
        ).toBeVisible();
        if (data.language) await expect(item).toContainText(data.language);
        await expect(item).not.toContainText(/estrellas|stars/);
        // S7: the title and one decision link, nothing else.
        const hrefs = item.locator("a");
        await expect(hrefs).toHaveCount(2);
        await expect(hrefs.nth(1)).toHaveText(DECISION[locale][index]!);
        await expect(hrefs.nth(1)).toHaveAttribute(
          "href",
          /\/(adr|decisions)\//,
        );
      }
    });
  });
}
