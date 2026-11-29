import { mkdir, readFile, rm } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { chromium } from "@playwright/test";
import { locales } from "../i18n/locales.js";

// ADR-0029: the CV template is a page that exists only during `astro build`.
// Once the site is built, each locale is printed to PDF with Playwright and the
// template is removed, so only the PDFs are published. There is no CV route in
// `astro dev` or in the deployed site.

export const templateRoute = "cv-template";
// ADR-0027: the PDFs are personal content.
export const pdfDir = "personal";

export function pdfPath(locale: string): string {
  return `/${pdfDir}/cv-${locale}.pdf`;
}

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
};

// The built files are served to the browser from disk under a reserved
// origin, so printing needs no server and makes no network request.
const origin = "http://cv.invalid";

export async function printCvs(dir: string): Promise<void> {
  const outDir = resolve(dir);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      let file = join(outDir, decodeURIComponent(url.pathname));
      if (!file.startsWith(outDir + sep)) return route.abort();
      if (url.pathname.endsWith("/")) file = join(file, "index.html");
      const body = await readFile(file).catch(() => undefined);
      if (!body) return route.fulfill({ status: 404 });
      return route.fulfill({
        body,
        contentType: contentTypes[extname(file)] ?? "application/octet-stream",
      });
    });

    await mkdir(join(outDir, pdfDir), { recursive: true });
    for (const locale of locales) {
      const response = await page.goto(`${origin}/${templateRoute}/${locale}/`);
      if (!response?.ok()) {
        throw new Error(`CV template for "${locale}" was not built`);
      }
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({
        path: join(outDir, pdfPath(locale)),
        format: "A4",
        printBackground: true,
        tagged: true,
      });
    }
  } finally {
    await browser.close();
  }
  await rm(join(outDir, templateRoute), { recursive: true, force: true });
}

export function cvIntegration(): AstroIntegration {
  return {
    name: "cv-pdf",
    hooks: {
      "astro:config:setup": ({ command, injectRoute }) => {
        if (command === "build") {
          injectRoute({
            pattern: `/${templateRoute}/[lang]`,
            entrypoint: "./src/cv/CvPage.astro",
            prerender: true,
          });
        }
      },
      "astro:build:done": async ({ dir }) => {
        await printCvs(fileURLToPath(dir));
      },
    },
  };
}
