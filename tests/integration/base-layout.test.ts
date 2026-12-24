import { describe, expect, it } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// antislop R-24: the header links only to sections the page declares, so a
// navigation item never points at a missing section.
import BaseLayout from "../../src/layouts/BaseLayout.astro";

async function render(
  sections: { id: string; label: string }[],
  sectionsPage?: string,
) {
  const container = await AstroContainer.create();
  const renderToString = container.renderToString.bind(container) as (
    component: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(BaseLayout, {
    props: {
      title: "Title",
      description: "Description",
      locale: "es",
      sections,
      ...(sectionsPage && { sectionsPage }),
    },
    request: new Request("https://jsisques.net/es/"),
  });
}

function header(html: string): string {
  return html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
}

// ADR-0040: the brand is the owner's handle, JSisques: the wordmark links
// home from the header and the "JS" mark is the favicon.
describe("base layout brand", () => {
  it("shows the JSisques wordmark as the home link", async () => {
    const html = header(await render([]));
    expect(html).toMatch(/<a\b[^>]*href="\/es\/"[^>]*>\s*JSisques\s*<\/a>/);
  });

  it("declares the SVG favicon and the touch icon", async () => {
    const html = await render([]);
    expect(html).toMatch(
      /<link\b[^>]*rel="icon"[^>]*href="\/personal\/favicon\.svg"[^>]*type="image\/svg\+xml"/,
    );
    expect(html).toMatch(
      /<link\b[^>]*rel="apple-touch-icon"[^>]*href="\/personal\/apple-touch-icon\.png"/,
    );
  });
});

function footer(html: string): string {
  return html.match(/<footer\b[\s\S]*?<\/footer>/)?.[0] ?? "";
}

// S10: one bar with the copyright, the source code and the decisions.
describe("base layout footer", () => {
  it("links to the source code and to the decision records", async () => {
    const html = footer(await render([]));
    expect(html).toContain('href="https://github.com/JSisques/portfolio"');
    expect(html).toContain(
      'href="https://github.com/JSisques/portfolio/tree/main/docs/adr"',
    );
  });

  it("carries the copyright of the build year", async () => {
    const html = footer(await render([]));
    expect(html).toContain(
      `© ${new Date().getFullYear()} Javier Plaza Sisqués`,
    );
  });

  it("repeats no section links", async () => {
    const html = footer(await render([{ id: "projects", label: "Proyectos" }]));
    expect(html).not.toMatch(/href="#/);
  });
});

describe("base layout navigation", () => {
  it("links to every declared section, labeled", async () => {
    const html = header(
      await render([
        { id: "projects", label: "Proyectos" },
        { id: "contact", label: "Contacto" },
      ]),
    );
    expect(html).toMatch(/<a\b[^>]*href="#projects"[^>]*>\s*Proyectos\s*<\/a>/);
    expect(html).toMatch(/<a\b[^>]*href="#contact"[^>]*>\s*Contacto\s*<\/a>/);
  });

  it("renders no section links when none are declared", async () => {
    const html = header(await render([]));
    expect(html).not.toMatch(/href="#/);
  });
});

// S3, S4: language is two links with the current one marked, the theme is an
// icon button, and a menu button controls the panel on small screens.
describe("base layout header controls", () => {
  it("links both languages and marks the current one", async () => {
    const html = header(await render([]));
    expect(html).toMatch(
      /<a\b[^>]*href="\/es\/"[^>]*aria-current="true"[^>]*aria-label="ES, Español"[^>]*>\s*ES\s*<\/a>/,
    );
    const en = html.match(/<a\b[^>]*href="\/en\/"[^>]*>\s*EN\s*<\/a>/)?.[0];
    expect(en).toContain('aria-label="EN, English"');
    expect(en).toContain('lang="en"');
    expect(en).not.toContain("aria-current=");
  });

  it("has a named theme button without a switch", async () => {
    const html = header(await render([]));
    expect(html).toMatch(
      /<button\b[^>]*data-theme-toggle[^>]*aria-label="Cambiar a tema oscuro"/,
    );
    expect(html).not.toContain("data-switch-track");
  });

  it("has a collapsed menu button that controls the panel", async () => {
    const html = header(await render([]));
    const button = html.match(/<button\b[^>]*data-menu-button[^>]*>/)?.[0];
    expect(button).toContain('aria-expanded="false"');
    expect(button).toContain('aria-controls="menu-panel"');
    expect(html).toContain('id="menu-panel"');
  });

  it("links to the sections of another page", async () => {
    const html = header(
      await render([{ id: "projects", label: "Proyectos" }], "/es/"),
    );
    expect(html).toMatch(/<a\b[^>]*href="\/es\/#projects"[^>]*>\s*Proyectos/);
  });
});
