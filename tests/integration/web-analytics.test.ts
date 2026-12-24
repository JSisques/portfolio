import { describe, it, expect, vi } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// ADR-0015: integration test - renders via the Astro Container API and
// asserts behavior, not static copy.
//
// ADR-0025: Cloudflare Web Analytics loads in production only. The beacon
// renders only when the build receives a site token, which only the
// production deploy provides.

vi.mock("../../src/projects/featured.js", () => ({
  featuredProjects: [],
  featuredRepositories: [],
}));

import WebAnalytics from "../../src/components/WebAnalytics.astro";
import Page from "../../src/pages/[lang]/index.astro";

const SITE = "https://jsisques.net";
const BEACON = "https://static.cloudflareinsights.com/beacon.min.js";

async function render(component: unknown, props: Record<string, unknown>) {
  const container = await AstroContainer.create({
    astroConfig: { site: SITE },
  });
  // The container types .astro imports as a generic factory; widen the
  // argument to match the renderToString call site.
  const renderToString = container.renderToString.bind(container) as (
    page: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(component, {
    request: new Request(`${SITE}/es/`),
    params: { lang: "es" },
    props,
  });
}

describe("Cloudflare Web Analytics beacon", () => {
  it("renders the beacon script with the site token", async () => {
    const html = await render(WebAnalytics, { token: "abc123" });
    const script = html.match(/<script\b[^>]*>/i)?.[0] ?? "";
    expect(script).toContain(`src="${BEACON}"`);
    expect(script).toContain('type="module"');
    expect(script).toContain(
      'data-cf-beacon="{&quot;token&quot;:&quot;abc123&quot;}"',
    );
  });

  it.each([undefined, ""])(
    "renders nothing when the token is %j",
    async (token) => {
      const html = await render(WebAnalytics, { token });
      expect(html).not.toContain("cloudflareinsights");
    },
  );

  it("renders exactly one beacon on a page built with a token", async () => {
    vi.stubEnv("PUBLIC_CF_WEB_ANALYTICS_TOKEN", "abc123");
    try {
      const html = await render(Page, {});
      expect(html.match(/static\.cloudflareinsights\.com/g)).toHaveLength(1);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("is absent from a page built without a token", async () => {
    const html = await render(Page, {});
    expect(html).not.toContain("cloudflareinsights");
  });
});
