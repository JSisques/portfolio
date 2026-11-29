import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { TURNSTILE_TEST_SITE_KEY } from "../contact/site-key.ts";
import { loadSiteKeyPages } from "./site-key.ts";

const tempDirs: string[] = [];

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function clientDir(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "jsisques-site-key-"));
  tempDirs.push(dir);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), content, "utf8");
  }
  return dir;
}

const widget = `<div class="cf-turnstile" data-sitekey="${TURNSTILE_TEST_SITE_KEY}"></div>`;

describe("loadSiteKeyPages", () => {
  it("replaces the test site key in every page that has the widget, for each URL of the page", async () => {
    const dir = clientDir({
      "es/index.html": `<main>es ${widget}</main>`,
      "en/index.html": `<main>en ${widget}</main>`,
      "index.html": "<p>redirect</p>",
      "_astro/app.js": `const k = "${TURNSTILE_TEST_SITE_KEY}";`,
    });

    const pages = await loadSiteKeyPages(dir, "0x4AAAAreal");

    expect([...pages.keys()].sort()).toEqual([
      "/en",
      "/en/",
      "/en/index.html",
      "/es",
      "/es/",
      "/es/index.html",
    ]);
    const es = pages.get("/es/");
    expect(es).toBe(
      `<main>es <div class="cf-turnstile" data-sitekey="0x4AAAAreal"></div></main>`,
    );
    expect(pages.get("/es")).toBe(es);
  });

  it("keeps the built pages when no site key is configured", async () => {
    const dir = clientDir({ "es/index.html": widget });

    expect((await loadSiteKeyPages(dir, undefined)).size).toBe(0);
    expect((await loadSiteKeyPages(dir, "")).size).toBe(0);
  });

  it("rejects a site key that would break out of the attribute", async () => {
    const dir = clientDir({ "es/index.html": widget });

    await expect(loadSiteKeyPages(dir, `x"><script>`)).rejects.toThrow(
      "Invalid TURNSTILE_SITE_KEY",
    );
  });
});
