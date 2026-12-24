import type { Locale } from "../i18n/locales.js";
import { projectKey, type ProjectNarrative } from "../content/schemas.js";
import type { ProjectGroup } from "./featured.js";
import type { Project, ProjectFacts, RepositoryData } from "./types.js";

// ADR-0036: a featured project without a narrative in the locale, or a
// repository without GitHub data, fails the build; the message names it.
export function buildProjects(
  featured: readonly (string | ProjectGroup)[],
  narratives: readonly ProjectNarrative[],
  github: Readonly<Record<string, RepositoryData>>,
  locale: Locale,
): Project[] {
  const dataOf = (repository: string): RepositoryData => {
    const data = github[repository];
    if (!data) {
      throw new Error(`GitHub data for ${repository} is missing`);
    }
    return { ...data };
  };

  return featured.map((entry) => {
    const key = typeof entry === "string" ? entry : entry.slug;
    const narrative = narratives.find(
      (item) => projectKey(item) === key && item.locale === locale,
    );
    if (!narrative) {
      throw new Error(
        `Project narrative for ${key} is missing in locale ${locale}`,
      );
    }
    const text = {
      title: narrative.title,
      summary: narrative.summary,
      story: narrative.story,
      notes: [...narrative.notes],
    };
    if (typeof entry === "string") {
      return {
        ...text,
        repository: entry,
        slug: entry.split("/")[1] ?? entry,
        github: dataOf(entry),
      };
    }
    const repositories = entry.repositories.map((repository) => {
      const data = dataOf(repository);
      const description =
        "descriptions" in narrative
          ? narrative.descriptions[repository]
          : undefined;
      if (!description) {
        throw new Error(
          `Project description for ${repository} is missing in locale ${locale}`,
        );
      }
      return { description, github: data };
    });
    return {
      ...text,
      slug: entry.slug,
      github: groupFacts(repositories.map((item) => item.github)),
      repositories,
    };
  });
}

// ADR-0044: the language they all share, or none, and the latest update.
function groupFacts(data: readonly RepositoryData[]): ProjectFacts {
  const [first] = data;
  return {
    language: data.every((item) => item.language === first?.language)
      ? (first?.language ?? null)
      : null,
    updatedAt: data
      .map((item) => item.updatedAt)
      .reduce((latest, date) =>
        Date.parse(date) > Date.parse(latest) ? date : latest,
      ),
  };
}
