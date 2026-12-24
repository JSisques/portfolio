import { z } from "astro/zod";
import { addDays, CALENDAR_DAYS } from "./dates.js";
import type { Activity, Contribution } from "./types.js";

// ADR-0043: GitHub GraphQL adapter for the build calendar. Errors never carry
// the token or anything about a private repository.

const LOGIN = "JSisques";
// The API returns at most this many repositories, and days per repository, so
// the year is read in windows short enough not to reach either.
const MAX_REPOSITORIES = 100;
const MAX_DAYS = 100;
const WINDOW_DAYS = 28;

export function contributionWindows(
  end: string,
): { from: string; to: string }[] {
  const windows = [];
  for (let from = 1 - CALENDAR_DAYS; from <= 0; from += WINDOW_DAYS) {
    windows.push({
      from: `${addDays(end, from)}T00:00:00Z`,
      to: `${addDays(end, Math.min(0, from + WINDOW_DAYS - 1))}T23:59:59Z`,
    });
  }
  return windows;
}

function contributionsQuery(end: string): string {
  const aliases = contributionWindows(end).map(
    ({ from, to }, index) =>
      `w${index}: contributionsCollection(from: "${from}", to: "${to}") { ...commits }`,
  );
  return `query { user(login: "${LOGIN}") { ${aliases.join(" ")} } }
fragment commits on ContributionsCollection {
  commitContributionsByRepository(maxRepositories: ${MAX_REPOSITORIES}) {
    repository { nameWithOwner name url isPrivate }
    contributions(first: ${MAX_DAYS}) {
      pageInfo { hasNextPage }
      nodes { occurredAt commitCount }
    }
  }
}`;
}

// Only the privacy flag is read before private entries are dropped.
const collectionSchema = z.object({
  commitContributionsByRepository: z.array(
    z.looseObject({
      repository: z.looseObject({ isPrivate: z.boolean() }),
    }),
  ),
});

const publicEntrySchema = z.object({
  repository: z.object({
    nameWithOwner: z.string(),
    name: z.string(),
    url: z.url({ protocol: /^https$/ }),
  }),
  contributions: z.object({
    pageInfo: z.object({ hasNextPage: z.boolean() }),
    nodes: z.array(
      z.object({
        occurredAt: z.iso.datetime(),
        commitCount: z.number().int().nonnegative(),
      }),
    ),
  }),
});

function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new Error("Invalid GitHub contributions response");
  }
  return parsed.data;
}

/** Turns one `contributionsCollection` per window into public contributions. */
export function parseContributions(
  collections: readonly unknown[],
): Contribution[] {
  return collections.flatMap((collection) => {
    const entries = parse(
      collectionSchema,
      collection,
    ).commitContributionsByRepository;
    if (entries.length >= MAX_REPOSITORIES) {
      throw new Error(
        `GitHub contributions may be truncated: a window returned ${MAX_REPOSITORIES} repositories`,
      );
    }
    return entries
      .filter((entry) => !entry.repository.isPrivate)
      .flatMap((entry) => {
        const { repository, contributions } = parse(publicEntrySchema, entry);
        if (contributions.pageInfo.hasNextPage) {
          throw new Error(
            `GitHub contribution days are truncated for ${repository.nameWithOwner}`,
          );
        }
        return contributions.nodes.map((node) => ({
          date: node.occurredAt.slice(0, 10),
          repository: repository.nameWithOwner,
          name: repository.name,
          url: repository.url,
          commits: node.commitCount,
        }));
      });
  });
}

const responseSchema = z.object({
  data: z.object({ user: z.record(z.string(), z.unknown()) }),
});
const errorsSchema = z.object({
  errors: z.array(z.object({ message: z.string() })).min(1),
});

export async function fetchActivity(options: {
  token: string;
  end: string;
  fetch?: typeof fetch;
}): Promise<Activity> {
  let response: Response;
  try {
    response = await (options.fetch ?? fetch)(
      "https://api.github.com/graphql",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${options.token}` },
        body: JSON.stringify({ query: contributionsQuery(options.end) }),
      },
    );
  } catch {
    // No cause: an invalid header error quotes the token.
    throw new Error("Failed to fetch contributions from the GitHub API");
  }
  if (!response.ok) {
    throw new Error(
      `GitHub API returned HTTP ${response.status} for the contributions query`,
    );
  }
  const payload: unknown = await response.json().catch(() => undefined);
  const failed = errorsSchema.safeParse(payload);
  if (failed.success) {
    const messages = failed.data.errors.map((error) => error.message);
    throw new Error(`GitHub API contributions query: ${messages.join("; ")}`);
  }
  const { user } = parse(responseSchema, payload).data;
  return {
    end: options.end,
    contributions: parseContributions(Object.values(user)),
  };
}
