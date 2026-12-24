import { test, expect } from "./test-base.js";
import fixture from "./fixtures/github.json" with { type: "json" };
import { featuredProjects } from "../../src/projects/featured.js";

// ADR-0041: every featured project has a detail page per locale, opened from
// its title on the home page. The build reads `fixtures/github.json`, so no
// test calls the real GitHub API.

const LOCALES = ["es", "en"] as const;
const OTHER = { es: "en", en: "es" } as const;

for (const locale of LOCALES) {
  test.describe(`${locale} project pages`, () => {
    for (const featured of featuredProjects) {
      const repositories = (
        typeof featured === "string" ? [featured] : featured.repositories
      ) as (keyof typeof fixture)[];
      const slug =
        typeof featured === "string"
          ? (featured.split("/")[1] as string)
          : featured.slug;
      const path = `/${locale}/projects/${slug}/`;

      test(`opens ${slug} from the home page`, async ({ page }) => {
        await page.goto(`/${locale}/`);
        const title = page
          .locator("section#projects")
          .locator(`h3 a[href="${path}"]`);
        const name = (await title.textContent())?.trim() ?? "";
        await title.click();

        await expect(page).toHaveURL(path);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(
          page.getByRole("heading", { level: 1, name }),
        ).toBeVisible();
        await expect(page).toHaveTitle(new RegExp(name));
        for (const repository of repositories) {
          const { url } = fixture[repository] as { url: string };
          await expect(
            page.locator(`main header a[href="${url}"]`),
          ).toBeVisible();
        }
        // docs/project-page-template.md: five body sections.
        await expect(
          page.locator(".project-body").getByRole("heading", { level: 2 }),
        ).toHaveCount(5);
      });

      test(`switches ${slug} to the other language`, async ({ page }) => {
        await page.goto(path);
        const other = OTHER[locale];
        await page.locator(`header a[hreflang="${other}"]`).click();
        await expect(page).toHaveURL(`/${other}/projects/${slug}/`);
        await expect(page.locator("html")).toHaveAttribute("lang", other);
      });

      test(`links ${slug} back to the projects section`, async ({ page }) => {
        await page.goto(path);
        await page.locator(`main a[href="/${locale}/#projects"]`).click();
        await expect(page).toHaveURL(`/${locale}/#projects`);
        await expect(page.locator("section#projects")).toBeInViewport();
      });
    }
  });
}
