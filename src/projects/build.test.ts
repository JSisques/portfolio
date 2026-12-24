import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { locales } from "../i18n/locales.js";
import type { ProjectNarrative } from "../content/schemas.js";
import { buildProjects } from "./build.js";
import { featuredProjects, featuredRepositories } from "./featured.js";
import type { RepositoryData } from "./types.js";

const portfolio: RepositoryData = {
  fullName: "JSisques/portfolio",
  language: "TypeScript",
  stars: 3,
  updatedAt: "2026-11-28T08:00:00Z",
  url: "https://github.com/JSisques/portfolio",
  homepage: null,
};

const radar: RepositoryData = {
  fullName: "JSisques/agent-radar",
  language: null,
  stars: 0,
  updatedAt: "2026-11-28T08:00:00Z",
  url: "https://github.com/JSisques/agent-radar",
  homepage: null,
};

const homelab: RepositoryData = {
  fullName: "JSisques/homelab",
  language: null,
  stars: 0,
  updatedAt: "2026-11-28T08:00:00Z",
  url: "https://github.com/JSisques/homelab",
  homepage: null,
};

const githubData: Record<string, RepositoryData> = {
  "JSisques/portfolio": portfolio,
  "JSisques/agent-radar": radar,
  "JSisques/homelab": homelab,
};

function narrativeFor(
  repository: string,
  locale: (typeof locales)[number],
): ProjectNarrative {
  return {
    locale,
    visibility: "both",
    repository,
    title: "title",
    summary: "summary",
    story: "story",
    notes: [],
  };
}

function errorMessage(fn: () => void): string {
  try {
    fn();
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return "";
}

const singles = [
  "JSisques/portfolio",
  "JSisques/agent-radar",
  "JSisques/homelab",
] as const;

describe("buildProjects", () => {
  it("returns one project per featured repository in featured order", () => {
    const narratives = singles.map((repository) =>
      narrativeFor(repository, "es"),
    );
    const projects = buildProjects(
      singles,
      [...narratives].reverse(),
      githubData,
      "es",
    );
    expect(projects.map((project) => project.repository)).toEqual([...singles]);
  });

  it("combines the narrative of the requested locale with the GitHub data", () => {
    const narratives = [
      narrativeFor(singles[0], "es"),
      {
        ...narrativeFor(singles[0], "en"),
        title: "English title",
      },
    ];
    const [project] = buildProjects([singles[0]], narratives, githubData, "en");
    expect(project?.title).toBe("English title");
    expect(project?.github).toEqual(portfolio);
  });

  it("ignores narratives for non-featured repositories", () => {
    const narratives = [
      ...singles.map((repository) => narrativeFor(repository, "es")),
      narrativeFor("JSisques/other", "es"),
    ];
    const projects = buildProjects(singles, narratives, githubData, "es");
    expect(projects.map((project) => project.repository)).toEqual([...singles]);
  });

  it("throws naming the repository and locale when the narrative is missing", () => {
    const repository = singles[0];
    const narratives = [narrativeFor(singles[1], "es")];
    const message = errorMessage(() =>
      buildProjects(singles, narratives, githubData, "es"),
    );
    expect(message).toContain(repository);
    expect(message).toContain("es");
  });

  it("throws naming the repository when the GitHub data is missing", () => {
    const repository = singles[1];
    const data: Record<string, RepositoryData> = {
      [singles[0]]: portfolio,
    };
    const narratives = singles.map((name) => narrativeFor(name, "es"));
    const message = errorMessage(() =>
      buildProjects(singles, narratives, data, "es"),
    );
    expect(message).toContain(repository);
  });

  // ADR-0041: the detail page slug is the repository name.
  it("derives each project's slug from its repository name", () => {
    const narratives = singles.map((repository) =>
      narrativeFor(repository, "es"),
    );
    const projects = buildProjects(singles, narratives, githubData, "es");
    expect(projects.map((project) => project.slug)).toEqual([
      "portfolio",
      "agent-radar",
      "homelab",
    ]);
  });

  it("does not mutate its inputs", () => {
    const narratives = singles.map((repository) =>
      narrativeFor(repository, "es"),
    );
    const snapshot = structuredClone(narratives);
    const projects = buildProjects(singles, narratives, githubData, "es");
    for (const project of projects) {
      project.notes.push({ label: "x", href: "https://example.com" });
      project.github.stars = 99;
    }
    expect(narratives).toEqual(snapshot);
    expect(portfolio.stars).toBe(3);
    expect(radar.stars).toBe(0);
  });
});

// ADR-0044: one project backed by several repositories.
describe("buildProjects with a grouped project", () => {
  const names = ["JSisques/ddd-kit", "JSisques/react-kit"] as const;
  const group = { slug: "typescript-kits", repositories: names };
  const data = (
    name: string,
    language: string | null,
    updatedAt: string,
  ): RepositoryData => ({
    fullName: name,
    language,
    stars: 1,
    updatedAt,
    url: `https://github.com/${name}`,
    homepage: null,
  });
  const kits = (first: string | null, second: string | null) => ({
    [names[0]]: data(names[0], first, "2026-12-24T12:00:00Z"),
    [names[1]]: data(names[1], second, "2026-12-20T12:00:00Z"),
  });
  const narrative: ProjectNarrative = {
    locale: "es",
    visibility: "both",
    group: group.slug,
    descriptions: { [names[0]]: "Base.", [names[1]]: "React." },
    title: "Kits",
    summary: "summary",
    story: "story",
    notes: [],
  };

  it("uses the group slug and lists each repository with its facts and description", () => {
    const github = kits("TypeScript", "TypeScript");
    const [project] = buildProjects([group], [narrative], github, "es");
    expect(project?.slug).toBe("typescript-kits");
    expect(project?.repository).toBeUndefined();
    expect(project?.repositories).toEqual([
      { description: "Base.", github: github[names[0]] },
      { description: "React.", github: github[names[1]] },
    ]);
  });

  it("states the language all repositories share and the latest update", () => {
    const [project] = buildProjects(
      [group],
      [narrative],
      kits("TypeScript", "TypeScript"),
      "es",
    );
    expect(project?.github).toEqual({
      language: "TypeScript",
      updatedAt: "2026-12-24T12:00:00Z",
    });
  });

  it.each(["JavaScript", null])(
    "states no language when one repository says %s",
    (other) => {
      const [project] = buildProjects(
        [group],
        [narrative],
        kits("TypeScript", other),
        "es",
      );
      expect(project?.github.language).toBeNull();
    },
  );

  it.each(names)("throws naming %s when its GitHub data is missing", (name) => {
    const github: Record<string, RepositoryData> = kits("TypeScript", null);
    delete github[name];
    expect(
      errorMessage(() => buildProjects([group], [narrative], github, "es")),
    ).toContain(name);
  });

  it("throws naming the repository and locale without its description", () => {
    const message = errorMessage(() =>
      buildProjects(
        [group],
        [{ ...narrative, descriptions: { [names[0]]: "Base." } }],
        kits("TypeScript", null),
        "es",
      ),
    );
    expect(message).toContain(names[1]);
    expect(message).toContain("es");
  });
});

// S16: the owner's featured list, in display order.
describe("featured projects", () => {
  it("puts the kits first, then the other projects", () => {
    expect(featuredProjects).toEqual([
      {
        slug: "typescript-kits",
        repositories: [
          "JSisques/ddd-kit",
          "JSisques/nestjs-kit",
          "JSisques/react-kit",
        ],
      },
      "JSisques/portfolio",
      "JSisques/agent-radar",
      "JSisques/homelab",
    ]);
    expect(featuredRepositories).toHaveLength(6);
  });
});

// docs/project-page-template.md: the body sections, in order, per locale.
const templateSections = {
  es: ["El problema", "Qué hace", "Cómo se construyó", "Decisiones", "Estado"],
  en: [
    "The problem",
    "What it does",
    "How it was built",
    "Decisions",
    "Status",
  ],
} as const;

describe("project narratives", () => {
  const projectsDir = fileURLToPath(
    new URL("../content/projects/", import.meta.url),
  );
  const slugs = featuredProjects.map((project) =>
    typeof project === "string"
      ? (project.split("/").at(-1) as string)
      : project.slug,
  );
  const read = (locale: string, slug: string) => {
    const text = readFileSync(
      path.join(projectsDir, locale, `${slug}.md`),
      "utf8",
    );
    const [, frontmatter = "", body = ""] = text.split(/^---\s*$/m);
    return {
      lines: frontmatter.split(/\r?\n/).map((line) => line.trim()),
      body,
    };
  };

  it("covers every featured project in every locale", () => {
    for (const locale of locales) {
      for (const [index, project] of featuredProjects.entries()) {
        const { lines } = read(locale, slugs[index] as string);
        if (typeof project === "string") {
          expect(lines).toContain(`repository: "${project}"`);
        } else {
          expect(lines).toContain(`group: "${project.slug}"`);
          for (const repository of project.repositories) {
            expect(lines.join("\n")).toContain(`"${repository}": "`);
          }
        }
      }
    }
  });

  // ADR-0029, ADR-0044: the grouped project is on the site and the CV.
  it("shows the grouped project on the CV", () => {
    for (const locale of locales) {
      expect(read(locale, "typescript-kits").lines).toContain(
        "visibility: both",
      );
    }
  });

  // ADR-0041: every detail page body follows the template, in order.
  it("follows the page template in every body", () => {
    for (const locale of locales) {
      for (const slug of slugs) {
        const headings = [
          ...read(locale, slug).body.matchAll(/^## (.+)$/gm),
        ].map((match) => match[1]?.trim());
        expect(headings, `${locale}/${slug}`).toEqual([
          ...templateSections[locale],
        ]);
      }
    }
  });
});
