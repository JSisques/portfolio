import { describe, expect, it } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// DESIGN.md: the hero is the single focal point of the home page. It names
// the owner, shows the headline from the about entry, and offers two real
// actions: the contact section and the CV PDF of the current locale.
import Hero from "../../src/components/Hero.astro";
import { pdfPath } from "../../src/cv/paths.js";
import { locales, type Locale } from "../../src/i18n/locales.js";
import { t } from "../../src/i18n/ui.js";

async function render(props: { locale: Locale; headline?: string }) {
  const container = await AstroContainer.create();
  const renderToString = container.renderToString.bind(container) as (
    component: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(Hero, { props });
}

function links(html: string): string[] {
  return html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? [];
}

describe("hero", () => {
  it.each(locales)("names the owner in the only h1 (%s)", async (locale) => {
    const html = await render({ locale, headline: "Headline" });
    expect(html.match(/<h1\b/g)).toHaveLength(1);
    expect(html).toMatch(
      /<h1\b[^>]*>\s*Javier\s*<br>\s*Plaza\s*<br>\s*Sisqués\s*<\/h1>/,
    );
  });

  it("shows the headline it is given", async () => {
    const html = await render({ locale: "es", headline: "Backend engineer" });
    expect(html).toContain("Backend engineer");
  });

  it.each(locales)(
    "links to the contact section, labeled in %s",
    async (locale) => {
      const html = await render({ locale, headline: "Headline" });
      const contact = links(html).find((a) => a.includes('href="#contact"'));
      expect(contact).toBeDefined();
      expect(contact).toContain(t(locale, "heroContact"));
    },
  );

  it.each(locales)("links to the CV PDF of the %s locale", async (locale) => {
    const html = await render({ locale, headline: "Headline" });
    const cv = links(html).find((a) => a.includes(`href="${pdfPath(locale)}"`));
    expect(cv).toBeDefined();
    expect(cv).toContain(t(locale, "heroCv"));
  });

  // DESIGN.md (ADR-0038): until the owner provides a portrait, the hero
  // shows an explicitly labeled slot, never a generated image.
  it("shows a labeled photo slot and no image without a portrait", async () => {
    const html = await render({ locale: "es", headline: "Headline" });
    expect(html).toMatch(
      /<svg\b[^>]*data-photo-placeholder[^>]*>[\s\S]*\[FOTO\]<\/text>/,
    );
    expect(html).not.toMatch(/<img\b/);
  });

  it("renders without a headline", async () => {
    const html = await render({ locale: "es" });
    expect(html).toMatch(/<h1\b/);
    expect(html).toContain('href="#contact"');
  });
});
