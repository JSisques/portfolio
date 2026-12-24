import { describe, expect, it } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// S13: the build calendar, server-rendered so it reads without JavaScript.
import BuildSection from "../../src/components/BuildSection.astro";
import type { Activity, Contribution } from "../../src/activity/types.js";
import type { Locale } from "../../src/i18n/locales.js";

async function render(locale: Locale, activity: Activity) {
  const container = await AstroContainer.create();
  const renderToString = container.renderToString.bind(container) as (
    component: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(BuildSection, { props: { locale, activity } });
}

const contribution = (
  date: string,
  name: string,
  commits: number,
): Contribution => ({
  date,
  repository: `JSisques/${name}`,
  name,
  url: `https://github.com/JSisques/${name}`,
  commits,
});

const activity: Activity = {
  end: "2026-03-31",
  contributions: [
    contribution("2026-03-20", "homelab", 1),
    contribution("2026-03-20", "portfolio", 4891),
  ],
};
const single: Activity = {
  end: "2026-03-31",
  contributions: [contribution("2026-03-20", "homelab", 1)],
};

const detail = (html: string) =>
  html.match(/<div\b[^>]*data-build-detail[\s\S]*?<\/ul>/)?.[0] ?? "";

describe("build section", () => {
  it.each([
    [
      "es",
      "Qué construyo cada día",
      "Mis commits públicos del último año: 4.892 en 2 repositorios. Pulsa un día para ver en qué trabajé.",
    ],
    [
      "en",
      "What I build each day",
      "My public commits of the last year: 4,892 in 2 repositories. Pick a day to see what I worked on.",
    ],
  ] as const)(
    "has the %s heading and the real totals",
    async (locale, heading, intro) => {
      const html = await render(locale, activity);
      expect(html).toMatch(/<section\b[^>]*id="build"/);
      expect(html).toContain(`${heading}</h2>`);
      expect(html).toContain(intro);
    },
  );

  it("uses the singular for one repository", async () => {
    expect(await render("es", single)).toContain("1 en 1 repositorio.");
    expect(await render("en", single)).toContain("1 in 1 repository.");
  });

  it("renders a named button per day, with one tab stop", async () => {
    const html = await render("es", activity);
    const days = html.match(/<button\b[^>]*>/g) ?? [];
    expect(days).toHaveLength(365);
    expect(days.filter((d) => d.includes('tabindex="0"'))).toHaveLength(1);
    expect(days.filter((d) => d.includes('aria-pressed="true"'))).toHaveLength(
      1,
    );
    const selected = days.find((d) => d.includes('aria-pressed="true"'))!;
    expect(selected).toContain('aria-label="20 de marzo: 4.892 commits"');
    expect(selected).toContain('tabindex="0"');
    expect(selected).toContain("level-4");
    expect(html).toContain('aria-label="31 de marzo: 0 commits"');
    expect(html).toContain('aria-label="Días del último año"');
  });

  it("renders the detail of the selected day, most commits first", async () => {
    const block = detail(await render("es", activity));
    expect(block).toContain('aria-live="polite"');
    expect(block).toContain("viernes, 20 de marzo de 2026");
    expect(block).toContain("4.892 commits");
    expect(block).toContain('href="https://github.com/JSisques/portfolio"');
    expect(block).toContain("4.891 commits");
    expect(block.indexOf(">portfolio<")).toBeLessThan(
      block.indexOf(">homelab<"),
    );
    expect(block).toContain("1 commit<");
  });

  it("says so when there is no activity", async () => {
    const html = await render("en", { end: "2026-03-31", contributions: [] });
    expect(detail(html)).toContain("No public commits");
  });

  // ADR-0033: the CSP blocks style attributes and unhashed inline scripts.
  it("has no inline style", async () => {
    expect(await render("es", activity)).not.toMatch(/\sstyle=/);
  });
});
