import type { AstroIntegration } from "astro";

// ADR-0013: the Cloudflare build is the production build; the Node build is
// the container image. `BUILD_TARGET=node pnpm build` selects the Node one.
export type BuildTarget = "cloudflare" | "node";

export function buildTarget(env: {
  BUILD_TARGET?: string | undefined;
}): BuildTarget {
  // Unset or empty (an unset CI variable) is the production build.
  const target = env.BUILD_TARGET || "cloudflare";
  if (target !== "cloudflare" && target !== "node") {
    throw new Error(
      `Unknown BUILD_TARGET: ${target} (expected cloudflare or node)`,
    );
  }
  return target;
}

// ADR-0007, ADR-0014: /api/contact is the only on-demand route. Each target
// has its own route module, so the Worker never bundles the SMTP adapter and
// the Node server never imports `cloudflare:workers`.
export function contactRouteIntegration(target: BuildTarget): AstroIntegration {
  return {
    name: "contact-route",
    hooks: {
      "astro:config:setup": ({ injectRoute }) => {
        injectRoute({
          pattern: "/api/contact",
          entrypoint: new URL(
            `../contact/routes/${target}.ts`,
            import.meta.url,
          ),
          prerender: false,
        });
      },
    },
  };
}
