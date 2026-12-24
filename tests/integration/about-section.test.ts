import { describe, expect, it } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// The about section is presentational: the page hands in the visible entry
// (L3 in the task doc), and the section only renders it.
import AboutSection from "../../src/components/AboutSection.astro";
import type { About } from "../../src/content/schemas.js";
import { locales, type Locale } from "../../src/i18n/locales.js";
import { t } from "../../src/i18n/ui.js";

async function render(locale: Locale, about: About) {
  const container = await AstroContainer.create();
  const renderToString = container.renderToString.bind(container) as (
    component: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(AboutSection, { props: { locale, about } });
}

function fixture(locale: Locale): About {
  return {
    locale,
    visibility: "site",
    headline: "Headline text.",
    summary: "Summary text.",
    stack: "Stack text.",
    workingStyle: "Working style text.",
    siteText: ["First site paragraph.", "Second site paragraph."],
    notes: [],
  };
}

describe("about section", () => {
  for (const locale of locales) {
    it(`labels the section from its heading (${locale})`, async () => {
      const html = await render(locale, fixture(locale));
      expect(html).toMatch(/<section\b[^>]*id="about"/);
      expect(html).toMatch(/<section\b[^>]*aria-labelledby="about-heading"/);
      expect(html).toMatch(
        new RegExp(
          `<h2\\b[^>]*id="about-heading"[^>]*>${t(locale, "aboutTitle")}</h2>`,
        ),
      );
    });

    it(`renders the two site paragraphs, not the CV text (${locale})`, async () => {
      const about = fixture(locale);
      const html = await render(locale, about);
      for (const text of about.siteText) {
        expect(html).toMatch(new RegExp(`<p\\b[^>]*>${text}</p>`));
      }
      for (const text of [about.summary, about.stack, about.workingStyle]) {
        expect(html).not.toContain(text);
      }
    });
  }
});
