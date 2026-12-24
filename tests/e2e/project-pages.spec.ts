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
        await expect(page.locator("[data-section] > h2")).toHaveCount(5);
      });

      test(`switches ${slug} to the other language`, async ({ page }) => {
        await page.goto(path);
        const other = OTHER[locale];
        await page.locator(`header a[hreflang="${other}"]`).click();
        await expect(page).toHaveURL(`/${other}/projects/${slug}/`);
        await expect(page.locator("html")).toHaveAttribute("lang", other);
      });

      test(`fits ${slug} at 320px, with every decision titled`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: 320, height: 640 });
        await page.goto(path);
        const scrollWidth = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        expect(scrollWidth).toBeLessThanOrEqual(320);
        const decisions = page.locator('[data-section="decisions"] li');
        expect(await decisions.count()).toBeGreaterThan(0);
        for (const decision of await decisions.all()) {
          await expect(
            decision.getByRole("heading", { level: 3 }),
          ).toBeVisible();
        }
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

test("the header of a project page opens the sections of the home", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es/projects/homelab/");
  const links = page.locator("header nav a");
  await expect(links).toHaveCount(5);
  await links.filter({ hasText: "Experiencia" }).click();
  await expect(page).toHaveURL("/es/#experience");
  await expect(page.locator("#experience-heading")).toBeInViewport();
});

// The next project of each page visits every project and comes back.
test("the next links go through every project", async ({ page }) => {
  await page.goto("/en/projects/homelab/");
  const visited = new Set<string>();
  for (let i = 0; i < featuredProjects.length; i++) {
    await page.locator("article > a").click();
    await page.waitForURL((url) => !visited.has(url.pathname));
    visited.add(new URL(page.url()).pathname);
  }
  expect(visited.size).toBe(featuredProjects.length);
  await expect(page).toHaveURL("/en/projects/homelab/");
});
