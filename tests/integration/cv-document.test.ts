import { describe, it, expect } from "vitest";
import {
  experimental_AstroContainer as AstroContainer,
  type ContainerRenderOptions,
} from "astro/container";

// ADR-0029: the CV is the HTML document the build prints to PDF. It shows the
// shared entries and the CV-only ones (for example, education).

import CvDocument from "../../src/cv/CvDocument.astro";
import type {
  About,
  Education,
  Experience,
  ProjectNarrative,
} from "../../src/content/schemas.js";
import { locales } from "../../src/i18n/locales.js";

async function render(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  const renderToString = container.renderToString.bind(container) as (
    component: unknown,
    options?: ContainerRenderOptions,
  ) => Promise<string>;
  return renderToString(CvDocument, { props });
}

const about: About = {
  locale: "es",
  visibility: "both",
  notes: [],
  headline: "Shared headline",
  summary: "Shared summary",
  stack: "Shared stack",
  workingStyle: "Shared working style",
  siteText: ["Site only paragraph", "Site only closing"],
};

const experience: Experience = {
  locale: "es",
  visibility: "both",
  notes: [],
  order: 1,
  role: "Shared role",
  company: "Shared company",
  period: "2024",
  responsibilities: ["Shared responsibility"],
  impact: ["Shared impact"],
  siteText: "Site only role text",
};

const project: ProjectNarrative = {
  locale: "es",
  visibility: "both",
  notes: [],
  repository: "JSisques/portfolio",
  title: "Shared project",
  summary: "Shared project summary",
  story: "Shared project story",
};

const education: Education = {
  locale: "es",
  visibility: "cv",
  notes: [],
  order: 1,
  degree: "CV-only degree",
  institution: "CV-only institution",
  period: "2020",
};

describe("CV document", () => {
  it.each(locales)("is a %s document", async (locale) => {
    const html = await render({
      locale,
      about,
      experience: [],
      projects: [],
      education: [],
    });
    expect(html).toMatch(new RegExp(`<html\\b[^>]*\\blang="${locale}"`));
  });

  it("renders the shared entries", async () => {
    const html = await render({
      locale: "es",
      about,
      experience: [experience],
      projects: [project],
      education: [],
    });
    expect(html).toContain("Shared summary");
    expect(html).toContain("Shared role");
    expect(html).toContain("Shared impact");
    expect(html).toContain("Shared project summary");
    expect(html).toContain('href="https://github.com/JSisques/portfolio"');
  });

  // ADR-0029: the short copy of the home page never reaches the CV.
  it("prints none of the site-only copy", async () => {
    const html = await render({
      locale: "es",
      about,
      experience: [experience],
      projects: [],
      education: [],
    });
    expect(html).not.toContain("Site only");
    expect(html).not.toContain(about.headline);
  });

  it("renders the CV-only entries", async () => {
    const html = await render({
      locale: "es",
      about,
      experience: [],
      projects: [],
      education: [education],
    });
    expect(html).toContain("CV-only degree");
    expect(html).toContain("CV-only institution");
  });

  it("orders the roles", async () => {
    const html = await render({
      locale: "es",
      about,
      experience: [
        { ...experience, order: 2, role: "Second role" },
        { ...experience, order: 1, role: "First role" },
      ],
      projects: [],
      education: [],
    });
    expect(html.indexOf("First role")).toBeLessThan(
      html.indexOf("Second role"),
    );
  });
});
