import { test, expect } from "./test-base.js";

// S3, S4: on small screens the header holds the wordmark and a menu button;
// the panel holds the section links, the languages and the theme button.

const SMALL = { width: 320, height: 640 };

test.describe("menu on small screens", () => {
  test.use({ viewport: SMALL });

  test("opens and closes the panel and keeps aria-expanded in sync", async ({
    page,
  }) => {
    await page.goto("/es/");
    const button = page.getByRole("button", { name: "Abrir menú" });
    const link = page
      .locator("header")
      .getByRole("link", { name: "Proyectos" });
    await expect(link).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Cambiar a tema oscuro" }),
    ).toBeHidden();
    await expect(button).toHaveAttribute("aria-expanded", "false");

    await button.click();
    const close = page.getByRole("button", { name: "Cerrar menú" });
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await expect(link).toBeVisible();
    await expect(page.getByRole("link", { name: "English" })).toBeVisible();

    await close.click();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(link).toBeHidden();
  });

  test("Escape closes it and returns focus to the button", async ({ page }) => {
    await page.goto("/es/");
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await page
      .locator("header")
      .getByRole("link", { name: "Proyectos" })
      .focus();
    await page.keyboard.press("Escape");
    const button = page.getByRole("button", { name: "Abrir menú" });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toBeFocused();
  });

  test("choosing a link closes it", async ({ page }) => {
    await page.goto("/es/");
    await page.getByRole("button", { name: "Abrir menú" }).click();
    const link = page.locator("header").getByRole("link", { name: "Contacto" });
    await link.click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(link).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Abrir menú" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("keeps the links reachable, with no menu button", async ({ page }) => {
      await page.goto("/es/");
      const header = page.locator("header");
      for (const name of ["Proyectos", "Contacto", "English"]) {
        await expect(header.getByRole("link", { name })).toBeVisible();
      }
      await expect(header.getByRole("button")).toHaveCount(0);
    });
  });
});

test("wide screens show the links without a menu button", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/es/");
  await expect(
    page.locator("header").getByRole("link", { name: "Proyectos" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Abrir menú" })).toBeHidden();
});
