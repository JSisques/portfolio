import { test, expect } from "./test-base.js";
import { t } from "../../src/i18n/ui.js";

// Issue #12, ADR-0029: the build publishes one CV PDF per language and no CV
// page. The PDFs are personal content (ADR-0027), served from `/personal/`.

for (const locale of ["es", "en"] as const) {
  test(`publishes the ${locale} CV as a PDF`, async ({ request }) => {
    const response = await request.get(`/personal/cv-${locale}.pdf`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    const body = await response.body();
    expect(body.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });

  test(`keeps the CV-only education off the ${locale} site`, async ({
    page,
  }) => {
    await page.goto(`/${locale}/`);
    await expect(
      page.getByRole("heading", { name: t(locale, "educationHeading") }),
    ).toHaveCount(0);
  });

  test(`does not publish the ${locale} CV template`, async ({ request }) => {
    const response = await request.get(`/cv-template/${locale}/`);
    expect(response.status()).toBe(404);
  });
}

for (const path of ["/cv", "/cv/", "/es/cv/", "/en/cv/"]) {
  test(`${path} is not a page`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
  });
}
