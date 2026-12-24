import { describe, it, expect } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// DESIGN.md: the projects section is a list of comparable entries on the
// secondary surface — local narrative plus GitHub facts, with the margin
// notes motif next to each entry.

import ProjectsSection from "../../src/components/ProjectsSection.astro";
import type { Project, RepositoryData } from "../../src/projects/types.js";
import { locales } from "../../src/i18n/locales.js";
import { t } from "../../src/i18n/ui.js";
import type { MarginNote } from "../../src/content/schemas.js";

const ADR =
  "https://github.com/JSisques/portfolio/blob/main/docs/adr/0004-astro-as-web-framework.md";

async function render(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  const renderToString = container.renderToString.bind(container) as (
    component: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(ProjectsSection, { props });
}

function github(overrides: Partial<RepositoryData> = {}): RepositoryData {
  return {
    fullName: "JSisques/portfolio",
    language: "TypeScript",
    stars: 12,
    updatedAt: "2026-11-01T10:00:00Z",
    url: "https://github.com/JSisques/portfolio",
    homepage: "https://jsisques.net",
    ...overrides,
  };
}

function project(overrides: Partial<Project> = {}): Project {
  return {
    repository: "JSisques/portfolio",
    slug: "portfolio",
    title: "Portfolio",
    summary: "This personal website and portfolio.",
    story: "It started as a weekend experiment and grew into a portfolio.",
    notes: [],
    github: github(),
    ...overrides,
  };
}

function links(html: string): string[] {
  return html.match(/<a\b[^>]*>[\s\S]*?<\/a>/g) ?? [];
}

describe("projects section", () => {
  it.each(locales)(
    "is labelled with the localized headings in %s",
    async (locale) => {
      const html = await render({ locale, projects: [project()] });
      expect(html).toMatch(/<section\b[^>]*id="projects"/);
      expect(html).toMatch(/aria-labelledby="projects-heading"/);
      expect(html).toMatch(
        new RegExp(
          `<h2\\b[^>]*id="projects-heading"[^>]*>${t(locale, "projectsHeading")}</h2>`,
        ),
      );
      expect(html).toContain(t(locale, "projectsLead"));
      expect(html).toContain(t(locale, "projectUpdated"));
    },
  );

  it("renders every narrative and GitHub field passed for each project", async () => {
    const project: Project = {
      repository: "JSisques/agent-radar",
      slug: "agent-radar",
      title: "Agent Radar",
      summary: "A dashboard for following AI agent activity.",
      story: "It began as a script to follow a few models.",
      notes: [],
      github: {
        fullName: "JSisques/agent-radar",
        language: "Go",
        stars: 7,
        updatedAt: "2026-10-15T08:30:00Z",
        url: "https://github.com/JSisques/agent-radar",
        homepage: "https://agent-radar.example",
      },
    };
    const html = await render({ locale: "es", projects: [project] });
    for (const text of [
      project.title,
      project.story,
      project.github.language,
      `<time datetime="${project.github.updatedAt}">`,
    ]) {
      expect(html).toContain(text);
    }
    // S7: the home shows the story; the summary is for the CV and the page.
    expect(html).not.toContain(project.summary);
  });

  it.each(locales)(
    "renders the last update as a <time> with the localized UTC date in %s",
    async (locale) => {
      const updatedAt = "2026-11-01T10:00:00Z";
      const expected = new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(updatedAt));
      const html = await render({
        locale,
        projects: [project({ github: github({ updatedAt }) })],
      });
      expect(html).toContain(
        `<time datetime="${updatedAt}">${expected}</time>`,
      );
    },
  );

  it("names no language when GitHub detects none", async () => {
    const html = await render({
      locale: "es",
      projects: [project({ github: github({ language: null }) })],
    });
    expect(html).not.toContain("TypeScript");
    expect(html).toContain(t("es", "projectUpdated"));
  });

  it.each(locales)(
    "shows no stars, repository or website link in %s",
    async (locale) => {
      const p = project();
      const html = await render({ locale, projects: [p] });
      expect(html).not.toContain(t(locale, "projectStars"));
      expect(html).not.toContain(`href="${p.github.url}"`);
      expect(html).not.toContain(`href="${p.github.homepage}"`);
    },
  );

  it("renders projects in the given order without mutating them", async () => {
    const first = project({ title: "First project" });
    const second = project({
      title: "Second project",
      github: github({ url: "https://github.com/JSisques/second" }),
    });
    const third = project({
      title: "Third project",
      github: github({ url: "https://github.com/JSisques/third" }),
    });
    const projects = [third, first, second];
    const html = await render({ locale: "es", projects });
    const position = (title: string) => html.indexOf(`>${title}</a>`);
    expect(position("Third project")).toBeGreaterThanOrEqual(0);
    expect(position("Third project")).toBeLessThan(position("First project"));
    expect(position("First project")).toBeLessThan(position("Second project"));
    expect(projects.map((p) => p.title)).toEqual([
      "Third project",
      "First project",
      "Second project",
    ]);
  });

  // ADR-0041: the title of each row opens the project's detail page.
  it.each(locales)(
    "links each project title to its detail page in %s",
    async (locale) => {
      const a = project();
      const b = project({ title: "Agent Radar", slug: "agent-radar" });
      const html = await render({ locale, projects: [a, b] });
      for (const p of [a, b]) {
        expect(html).toMatch(
          new RegExp(
            `<h3\\b[^>]*>\\s*<a\\b[^>]*href="/${locale}/projects/${p.slug}/"[^>]*>${p.title}</a>\\s*</h3>`,
          ),
        );
      }
    },
  );

  it("shows only the first note as the decision link", async () => {
    const notes: MarginNote[] = [
      { label: "Why I chose Astro", href: ADR },
      { label: "Why pnpm", href: "https://github.com/JSisques/portfolio/x" },
    ];
    const html = await render({ locale: "es", projects: [project({ notes })] });
    expect(links(html)).toHaveLength(2);
    expect(html).toMatch(
      new RegExp(`<a\\b[^>]*href="${ADR}"[^>]*>\\s*Why I chose Astro\\s*</a>`),
    );
    expect(html).not.toContain("Why pnpm");
  });

  it("renders no decision link for a project without notes", async () => {
    const html = await render({ locale: "es", projects: [project()] });
    expect(links(html)).toHaveLength(1);
  });

  // ADR-0039: a screenshot is shown when the owner provides one, with the
  // project title as alt text; otherwise the project is text only.
  it("shows the screenshot of a project that has one", async () => {
    const image = {
      src: "/src/assets/personal/projects/portfolio.png",
      width: 1600,
      height: 1000,
      format: "png",
    };
    const withImage = project({ title: "With image" });
    const withoutImage = project({
      title: "Without image",
      repository: "JSisques/agent-radar",
      github: github({ url: "https://github.com/JSisques/agent-radar" }),
    });
    const html = await render({
      locale: "es",
      projects: [withImage, withoutImage],
      images: { "JSisques/portfolio": image },
    });
    const images = html.match(/<img\b[^>]*>/g) ?? [];
    expect(images).toHaveLength(1);
    expect(images[0]).toContain('alt="With image"');
  });

  it("shows no image when no project has a screenshot", async () => {
    const html = await render({ locale: "es", projects: [project()] });
    expect(html).not.toMatch(/<img\b/);
  });

  // ADR-0044: a project backed by several repositories is the lead item.
  describe("grouped project", () => {
    const names = ["ddd-kit", "nestjs-kit", "react-kit"];
    const group: Project = {
      slug: "typescript-kits",
      title: "Kits",
      summary: "summary",
      story: "Three libraries.",
      notes: [{ label: "What goes in a kit", href: ADR }],
      github: { language: "TypeScript", updatedAt: "2026-12-24T12:00:00Z" },
      repositories: names.map((name) => ({
        description: `About ${name}.`,
        github: github({
          fullName: `JSisques/${name}`,
          url: `https://github.com/JSisques/${name}`,
        }),
      })),
    };

    it.each(locales)(
      "leads the %s section with the detail link, facts and repositories",
      async (locale) => {
        const html = await render({
          locale,
          projects: [group, project()],
        });
        const lead = html.match(/<article\b[\s\S]*?<\/article>/)?.[0] ?? "";
        expect(lead).toMatch(
          new RegExp(
            `<h3\\b[^>]*>\\s*<a\\b[^>]*href="/${locale}/projects/typescript-kits/"[^>]*>Kits</a>\\s*</h3>`,
          ),
        );
        for (const text of [
          group.story,
          "TypeScript",
          '<time datetime="2026-12-24T12:00:00Z">',
          `href="${ADR}"`,
        ]) {
          expect(lead).toContain(text);
        }
        for (const name of names) {
          expect(lead).toMatch(
            new RegExp(
              `<a\\b[^>]*href="https://github.com/JSisques/${name}"[^>]*>\\s*${name}\\s*</a>[\\s\\S]*?About ${name}\\.`,
            ),
          );
        }
        // Title, decision link and one link per repository.
        expect(links(lead)).toHaveLength(5);
        expect(html.indexOf(">Kits</a>")).toBeLessThan(
          html.indexOf(">Portfolio</a>"),
        );
        expect(html.match(/<li data-reveal/g)).toHaveLength(1);
      },
    );
  });

  it("renders nothing without projects", async () => {
    const html = await render({ locale: "es", projects: [] });
    expect(html.trim()).toBe("");
  });
});
