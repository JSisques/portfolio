import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { TURNSTILE_TEST_SITE_KEY } from "../contact/site-key.ts";

// ADR-0013 (owner decision L2 in odd/tasks/container-image.md): the image is
// built with the Turnstile test site key and the runtime TURNSTILE_SITE_KEY
// replaces it at startup. The built files stay untouched (read-only root
// filesystems work and a restart can change the key); the rewritten pages
// are served from memory.

const testKeyAttribute = `data-sitekey="${TURNSTILE_TEST_SITE_KEY}"`;

// Turnstile site keys are alphanumeric with `-` and `_`. Anything else could
// break out of the HTML attribute.
const siteKeyPattern = /^[\w-]+$/;

async function htmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => join(entry.parentPath, entry.name));
}

// Every URL the static server answers with this file: `es/index.html` is
// `/es`, `/es/`, and `/es/index.html`.
function urlsOf(file: string): string[] {
  const path = `/${file.split(sep).join("/")}`;
  if (!path.endsWith("/index.html")) return [path];
  const dir = path.slice(0, -"index.html".length);
  return dir === "/" ? ["/", path] : [dir.slice(0, -1), dir, path];
}

// Returns the rewritten pages keyed by URL pathname; empty when no key is
// configured, so the built pages are served as they are.
export async function loadSiteKeyPages(
  clientDir: string,
  siteKey: string | undefined,
): Promise<Map<string, string>> {
  const pages = new Map<string, string>();
  if (!siteKey) return pages;
  if (!siteKeyPattern.test(siteKey)) {
    throw new Error("Invalid TURNSTILE_SITE_KEY");
  }
  for (const file of await htmlFiles(clientDir)) {
    const html = await readFile(file, "utf8");
    if (!html.includes(testKeyAttribute)) continue;
    const rewritten = html.replaceAll(
      testKeyAttribute,
      `data-sitekey="${siteKey}"`,
    );
    for (const url of urlsOf(relative(clientDir, file))) {
      pages.set(url, rewritten);
    }
  }
  return pages;
}
