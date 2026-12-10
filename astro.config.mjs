// @ts-check
import cloudflare from "@astrojs/cloudflare";
import node from "@astrojs/node";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { buildTarget, contactRouteIntegration } from "./src/build/target.ts";
import { cvIntegration } from "./src/cv/integration.ts";
import { securityHeadersIntegration } from "./src/security/integration.ts";

// ADR-0013: `BUILD_TARGET=node` builds the container image's Node server;
// the default is the Cloudflare production build.
const target = buildTarget(process.env);

// ADR-0026: locale-prefixed routes, Spanish is the default locale.
export default defineConfig({
  site: "https://jsisques.net",
  // ADR-0035: pages stay prerendered (static output); the adapter serves the
  // on-demand contact endpoint from the Worker (ADR-0007). Prerendering runs
  // in Node, not workerd, so the build keeps reading `process.env` and the
  // filesystem (GitHub data and its fixture seam, ADR-0036).
  // The site has no `astro:assets` images and no sessions, so no Images or
  // KV binding is added to the Worker or provisioned on deploy.
  // The Node target builds a standalone handler that src/server/main.ts
  // wraps with the security headers (ADR-0033).
  adapter:
    target === "node"
      ? node({ mode: "standalone" })
      : cloudflare({
          prerenderEnvironment: "node",
          imageService: "passthrough",
        }),
  session: false,
  // ADR-0041: the syntax highlighter writes inline styles, which the CSP
  // (`style-src 'self'`) blocks, so Markdown code blocks are plain.
  markdown: { syntaxHighlight: false },
  i18n: {
    locales: ["es", "en"],
    defaultLocale: "es",
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  // ADR-0033: security headers and the strict CSP on every response.
  // ADR-0029: the CV PDFs are printed at the end of the build.
  // ADR-0007, ADR-0014: the contact route of the selected target.
  integrations: [
    contactRouteIntegration(target),
    securityHeadersIntegration({
      cloudflareHeadersFile: target === "cloudflare",
    }),
    cvIntegration(),
  ],
  vite: {
    plugins: [tailwindcss()],
    // Astro inlines small bundled scripts and styles, which the hash-only
    // CSP would block. With inlining off, the only inline script is the
    // hashed theme script.
    build: { assetsInlineLimit: 0 },
  },
});
