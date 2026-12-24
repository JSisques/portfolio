import { describe, it, expect } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// DESIGN.md: the experience section is plain rows — years, company, role and
// one short text. The CV keeps the months, responsibilities and impact.

import ExperienceSection from "../../src/components/ExperienceSection.astro";
import type { Experience } from "../../src/content/schemas.js";
import { locales } from "../../src/i18n/locales.js";
import { t } from "../../src/i18n/ui.js";

async function render(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  const renderToString = container.renderToString.bind(container) as (
    component: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(ExperienceSection, { props });
}

function entry(overrides: Partial<Experience> = {}): Experience {
  return {
    locale: "es",
    visibility: "site",
    notes: [],
    order: 1,
    role: "Senior software engineer",
    company: "Example Corp",
    period: "2022 – 2024",
    responsibilities: ["Led the platform team"],
    impact: ["Shipped the design system"],
    siteText: "I ran the platform team.",
    ...overrides,
  };
}

describe("experience section", () => {
  it.each(locales)(
    "is labelled with the localized headings in %s",
    async (locale) => {
      const html = await render({ locale, entries: [entry({ locale })] });
      expect(html).toMatch(/<section\b[^>]*id="experience"/);
      expect(html).toMatch(/aria-labelledby="experience-heading"/);
      expect(html).toMatch(
        new RegExp(
          `<h2\\b[^>]*id="experience-heading"[^>]*>${t(locale, "experienceHeading")}</h2>`,
        ),
      );
    },
  );

  it("renders the company, the role and the short site text only", async () => {
    const fields = entry({
      role: "Backend engineer",
      company: "Northwind",
      period: "mar. 2022 – abr. 2024",
    });
    const html = await render({ locale: "es", entries: [fields] });
    expect(html).toMatch(/<h3\b[^>]*>Northwind<\/h3>/);
    expect(html).toContain(fields.role);
    expect(html).toContain(fields.siteText);
    for (const text of [
      fields.period,
      ...fields.responsibilities,
      ...fields.impact,
    ]) {
      expect(html).not.toContain(text);
    }
  });

  it.each([
    ["es", "ago. 2025 – actualidad", "2025 – hoy"],
    ["en", "Aug 2025 – present", "2025 – today"],
    ["es", "dic. 2024 – ago. 2025", "2024 – 2025"],
    ["es", "oct. 2024 – dic. 2024", "2024"],
    ["es", "2021 – 2023", "2021 – 2023"],
    ["es", "2020", "2020"],
  ] as const)(
    "shows the years of the %s period %s",
    async (locale, period, years) => {
      const html = await render({
        locale,
        entries: [entry({ locale, period })],
      });
      expect(html).toMatch(new RegExp(`<p\\b[^>]*>${years}</p>`));
    },
  );

  it("renders roles in ascending order without mutating the entries", async () => {
    const first = entry({ order: 1, company: "First" });
    const second = entry({ order: 2, company: "Second" });
    const third = entry({ order: 3, company: "Third" });
    const entries = [third, first, second];
    const html = await render({ locale: "es", entries });
    const position = (e: Experience) => html.indexOf(`>${e.company}</h3>`);
    expect(position(first)).toBeGreaterThanOrEqual(0);
    expect(position(first)).toBeLessThan(position(second));
    expect(position(second)).toBeLessThan(position(third));
    expect(entries.map((e) => e.order)).toEqual([3, 1, 2]);
  });

  it("renders nothing without entries", async () => {
    const html = await render({ locale: "es", entries: [] });
    expect(html.trim()).toBe("");
  });
});
