import { describe, it, expect } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// ADR-0041: the detail page template of a featured project — the narrative
// heading, the GitHub facts and links, the screenshot when there is one, the
// Markdown body, and the margin notes.

import ProjectDetail from "../../src/components/ProjectDetail.astro";
import type { Project } from "../../src/projects/types.js";
import { locales } from "../../src/i18n/locales.js";
import { t } from "../../src/i18n/ui.js";

async function render(
  props: Record<string, unknown>,
  problem = "<p>Body text.</p>",
) {
  // docs/project-page-template.md: five sections.
  const body = `<h2>The problem</h2>${problem}<h2>What it does</h2><p>a</p><h2>How it was built</h2><p>b</p><h2>Decisions</h2><p>c</p><h2>Status</h2><p>d</p>`;
  const container = await AstroContainer.create();
  const renderToString = container.renderToString.bind(container) as (
    component: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(ProjectDetail, {
    props: { body, next: { slug: "next", title: "Next one" }, ...props },
  });
}

function project(overrides: Partial<Project> = {}): Project {
  return {
    repository: "JSisques/homelab",
    slug: "homelab",
    title: "homelab",
    summary: "Infrastructure as code for my homelab.",
    story: "A short story for the home row.",
    notes: [],
    github: {
      fullName: "JSisques/homelab",
      language: "Python",
      stars: 4,
      updatedAt: "2026-12-09T10:00:00Z",
      url: "https://github.com/JSisques/homelab",
      homepage: "https://homelab.example",
    },
    ...overrides,
  };
}

describe("project detail", () => {
  it.each(locales)(
    "shows the title as the only top-level heading with the summary in %s",
    async (locale) => {
      const p = project();
      const html = await render({ locale, project: p });
      const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g) ?? [];
      expect(h1).toHaveLength(1);
      expect(h1[0]).toContain(p.title);
      expect(html).toContain(p.summary);
    },
  );

  it.each(locales)(
    "links back to the projects section of the %s home page",
    async (locale) => {
      const html = await render({ locale, project: project() });
      expect(html).toMatch(
        new RegExp(
          `<a\\b[^>]*href="/${locale}/#projects"[^>]*>[\\s\\S]*?${t(locale, "projectBackLink")}`,
        ),
      );
    },
  );

  it("renders the GitHub facts and links", async () => {
    const p = project();
    const html = await render({ locale: "en", project: p });
    for (const text of [
      p.github.language as string,
      `stars: ${p.github.stars}`,
      `<time datetime="${p.github.updatedAt}">`,
      `href="${p.github.url}"`,
      `href="${p.github.homepage}"`,
    ]) {
      expect(html).toContain(text);
    }
  });

  // ADR-0044: a grouped project lists every repository with links and facts.
  it.each(locales)(
    "lists each repository of a grouped project in %s",
    async (locale) => {
      const repositories = ["ddd-kit", "nestjs-kit", "react-kit"].map(
        (name, index) => ({
          description: `About ${name}.`,
          github: {
            fullName: `JSisques/${name}`,
            language: "TypeScript",
            stars: 0,
            updatedAt: `2026-12-2${index}T10:00:00Z`,
            url: `https://github.com/JSisques/${name}`,
            homepage: null,
          },
        }),
      );
      const html = await render({
        locale,
        project: project({
          repository: undefined,
          slug: "typescript-kits",
          github: {
            language: "TypeScript",
            updatedAt: "2026-12-22T10:00:00Z",
          },
          repositories,
        }),
      });
      const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
      for (const { description, github } of repositories) {
        expect(header).toContain(description);
        expect(header).toContain(`href="${github.url}"`);
        expect(header).toContain(`<time datetime="${github.updatedAt}">`);
      }
      expect(header).toContain(t(locale, "projectRepositoryLink"));
      expect(header).not.toContain(t(locale, "projectStars"));
    },
  );

  it("renders each section of the body under its heading", async () => {
    const html = await render(
      { locale: "es", project: project() },
      "<p>Texto del cuerpo.</p>",
    );
    const section =
      html.match(
        /<section\b[^>]*data-section="problem"[\s\S]*?<\/section>/,
      )?.[0] ?? "";
    expect(section).toMatch(/<h2\b[^>]*>\s*The problem\s*<\/h2>/);
    expect(section).toContain("<p>Texto del cuerpo.</p>");
    expect(html.match(/<h2\b/g)).toHaveLength(5);
  });

  it.each(locales)("links to the next project in %s", async (locale) => {
    const html = await render({ locale, project: project() });
    expect(html).toMatch(
      new RegExp(
        `<a\\b[^>]*href="/${locale}/projects/next/"[^>]*>[\\s\\S]*?${t(locale, "projectNext")}[\\s\\S]*?Next one`,
      ),
    );
  });

  it("names npm when the homepage is a package", async () => {
    const npm = "https://www.npmjs.com/package/x";
    const p = project();
    const html = await render({
      locale: "en",
      project: project({ github: { ...p.github, homepage: npm } }),
    });
    const link = html
      .match(/<a\b[^>]*>[^<]*<\/a>/g)
      ?.find((a) => a.includes(t("en", "projectOpenPackage")));
    expect(link).toContain(`href="${npm}"`);
  });

  it("links each margin note", async () => {
    const note = {
      label: "Why pull: ADR-0004",
      href: "https://github.com/JSisques/homelab/blob/main/docs/decisions/0004-pull-based-deployment.md",
    };
    const html = await render({
      locale: "en",
      project: project({ notes: [note] }),
    });
    expect(html).toMatch(
      new RegExp(`<a\\b[^>]*href="${note.href}"[^>]*>${note.label}</a>`),
    );
  });

  it("shows the screenshot only when there is one", async () => {
    const image = {
      src: "/src/assets/personal/projects/homelab.png",
      width: 1600,
      height: 1000,
      format: "png",
    };
    const withImage = await render({
      locale: "es",
      project: project(),
      image,
    });
    const images = withImage.match(/<img\b[^>]*>/g) ?? [];
    expect(images).toHaveLength(1);
    expect(images[0]).toContain('alt="homelab"');

    const without = await render({ locale: "es", project: project() });
    expect(without).not.toMatch(/<img\b/);
  });
});
