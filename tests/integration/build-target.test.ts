import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { describe, expect, it, vi } from "vitest";
import {
  buildTarget,
  contactRouteIntegration,
} from "../../src/build/target.js";

// ADR-0013: one codebase, two build targets. The contact route is injected
// per target so the Worker bundle never imports the Node SMTP adapter and the
// Node bundle never imports `cloudflare:workers`.

type SetupHook = NonNullable<AstroIntegration["hooks"]["astro:config:setup"]>;
type SetupOptions = Parameters<SetupHook>[0];

async function injectedRoutes(integration: AstroIntegration) {
  const injectRoute = vi.fn();
  const setup = integration.hooks["astro:config:setup"];
  await setup?.({ injectRoute } as unknown as SetupOptions);
  return injectRoute.mock.calls.map(
    ([route]) =>
      route as {
        pattern: string;
        entrypoint: URL;
      },
  );
}

describe("buildTarget", () => {
  it("is node only when BUILD_TARGET is node", () => {
    expect(buildTarget({ BUILD_TARGET: "node" })).toBe("node");
    expect(buildTarget({})).toBe("cloudflare");
    expect(buildTarget({ BUILD_TARGET: "" })).toBe("cloudflare");
    expect(buildTarget({ BUILD_TARGET: "cloudflare" })).toBe("cloudflare");
  });

  it("rejects an unknown BUILD_TARGET", () => {
    expect(() => buildTarget({ BUILD_TARGET: "vercel" })).toThrow(
      "Unknown BUILD_TARGET: vercel (expected cloudflare or node)",
    );
  });
});

describe("contactRouteIntegration", () => {
  it.each(["cloudflare", "node"] as const)(
    "injects /api/contact from the %s route module",
    async (target) => {
      const routes = await injectedRoutes(contactRouteIntegration(target));

      expect(routes).toHaveLength(1);
      expect(routes[0]?.pattern).toBe("/api/contact");
      const entrypoint = fileURLToPath(routes[0]!.entrypoint);
      expect(entrypoint.replaceAll("\\", "/")).toMatch(
        new RegExp(`/src/contact/routes/${target}\\.ts$`),
      );
      expect(existsSync(entrypoint)).toBe(true);
    },
  );
});
