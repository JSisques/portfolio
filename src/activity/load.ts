import { readFile } from "node:fs/promises";
import { z } from "astro/zod";
import { isoDay } from "./dates.js";
import { fetchActivity, parseContributions } from "./github.js";
import type { Activity } from "./types.js";

interface LoadEnv {
  GITHUB_DATA_FIXTURE?: string | undefined;
  GITHUB_TOKEN?: string | undefined;
}

// The fixture holds API responses, so tests run the same parsing and privacy
// rule as a real build. It also fixes the end date.
const fixtureSchema = z.object({
  activity: z.object({
    end: z.iso.date(),
    collections: z.array(z.unknown()),
  }),
});

/** Whether this build shows the calendar: it needs a token or the fixture. */
export const hasActivity = (env: LoadEnv = process.env): boolean =>
  Boolean(env.GITHUB_DATA_FIXTURE || env.GITHUB_TOKEN);

/**
 * ADR-0043: the activity of the year ending on the build date, or `null` when
 * there is no token to query it with.
 */
export async function loadActivity(
  env: LoadEnv = process.env,
  fetchImpl?: typeof fetch,
  now: Date = new Date(),
): Promise<Activity | null> {
  if (env.GITHUB_DATA_FIXTURE) {
    const parsed = fixtureSchema.safeParse(
      JSON.parse(await readFile(env.GITHUB_DATA_FIXTURE, "utf8")),
    );
    if (!parsed.success) {
      throw new Error("Missing or invalid activity in the GitHub data fixture");
    }
    const { end, collections } = parsed.data.activity;
    return { end, contributions: parseContributions(collections) };
  }
  if (!env.GITHUB_TOKEN) {
    console.warn(
      "GITHUB_TOKEN is not set: the build calendar is omitted from this build.",
    );
    return null;
  }
  return fetchActivity({
    token: env.GITHUB_TOKEN,
    end: isoDay(now),
    ...(fetchImpl && { fetch: fetchImpl }),
  });
}
