import { describe, it, expect } from "vitest";
import {
  aboutSchema,
  experienceSchema,
  localeEntries,
  marginNoteSchema,
  projectSchema,
} from "./schemas.js";

const about = {
  locale: "es",
  headline: "[REAL DATA]",
  siteText: ["[REAL DATA]", "[REAL DATA]"],
};

const experience = {
  locale: "en",
  order: 1,
  role: "[REAL DATA]",
  company: "[REAL DATA]",
  period: "[REAL DATA]",
  siteText: "[REAL DATA]",
};

describe("about", () => {
  it("accepts an entry with a headline", () => {
    expect(aboutSchema.safeParse(about).success).toBe(true);
  });

  it("requires the headline shown under the name in the hero", () => {
    const withoutHeadline: Partial<typeof about> = { ...about };
    delete withoutHeadline.headline;
    expect(aboutSchema.safeParse(withoutHeadline).success).toBe(false);
  });
});

// ADR-0042: the home page has short copy.
describe("site copy", () => {
  it("requires two site paragraphs in about", () => {
    for (const siteText of [undefined, ["one"], ["a", "b", "c"]]) {
      expect(aboutSchema.safeParse({ ...about, siteText }).success).toBe(false);
    }
  });

  it("requires the short site text of a role", () => {
    for (const siteText of [undefined, ""]) {
      expect(
        experienceSchema.safeParse({ ...experience, siteText }).success,
      ).toBe(false);
    }
  });
});

describe("locale", () => {
  it("rejects a locale the site does not serve", () => {
    expect(aboutSchema.safeParse({ ...about, locale: "fr" }).success).toBe(
      false,
    );
  });
});

describe("margin notes", () => {
  it("accepts an https link to a real artifact", () => {
    const note = {
      label: "ADR-0004",
      href: "https://github.com/JSisques/portfolio/blob/main/docs/adr/0004-astro-as-web-framework.md",
    };
    expect(marginNoteSchema.safeParse(note).success).toBe(true);
  });

  it.each(["#about", "/es/", "http://example.com", "javascript:alert(1)"])(
    "rejects %s as a target",
    (href) => {
      expect(marginNoteSchema.safeParse({ label: "x", href }).success).toBe(
        false,
      );
    },
  );

  it("defaults to no notes", () => {
    expect(aboutSchema.parse(about).notes).toEqual([]);
    expect(experienceSchema.parse(experience).notes).toEqual([]);
  });
});

describe("project", () => {
  const project = {
    locale: "es",
    repository: "JSisques/portfolio",
    title: "[REAL DATA]",
    summary: "[REAL DATA]",
    story: "[REAL DATA]",
  };

  it("accepts a valid entry and defaults notes to []", () => {
    const parsed = projectSchema.parse(project);
    expect(parsed.notes).toEqual([]);
    expect(parsed).toMatchObject({ repository: "JSisques/portfolio" });
  });

  it.each(["no-slash", "owner/", "/name", "owner/name/extra", "owner/na me"])(
    "rejects a malformed repository %s",
    (repository) => {
      expect(projectSchema.safeParse({ ...project, repository }).success).toBe(
        false,
      );
    },
  );

  it.each(["title", "summary", "story"] as const)(
    "rejects an empty %s",
    (field) => {
      expect(projectSchema.safeParse({ ...project, [field]: "" }).success).toBe(
        false,
      );
    },
  );
});

describe("localeEntries", () => {
  it("keeps the entries of one locale", () => {
    const entries = [
      { id: "a", data: { locale: "es" as const } },
      { id: "b", data: { locale: "en" as const } },
      { id: "c", data: { locale: "es" as const } },
    ];
    expect(localeEntries(entries, "es").map((e) => e.id)).toEqual(["a", "c"]);
  });
});

// ADR-0044: a grouped project is named by its group and has one line per
// repository. `slug` is not used: the content loader takes it as the entry id.
describe("grouped project narrative", () => {
  const group = {
    locale: "es",
    group: "typescript-kits",
    descriptions: { "JSisques/ddd-kit": "Base." },
    title: "Kits",
    summary: "summary",
    story: "story",
  };

  it("is accepted with its group and descriptions", () => {
    expect(projectSchema.parse(group)).toMatchObject({
      group: "typescript-kits",
      descriptions: group.descriptions,
    });
  });
});
