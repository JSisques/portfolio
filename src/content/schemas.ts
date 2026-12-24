import { z } from "astro/zod";
import { locales, type Locale } from "../i18n/locales.js";

// DESIGN.md: margin notes always link to something real (an ADR, a pull
// request, a repository), so only absolute https URLs are accepted.
export const marginNoteSchema = z.object({
  label: z.string().min(1),
  href: z.url({ protocol: /^https$/ }),
});
export type MarginNote = z.infer<typeof marginNoteSchema>;

const entryBase = {
  locale: z.enum(locales),
  notes: z.array(marginNoteSchema).default([]),
};

export const aboutSchema = z.object({
  ...entryBase,
  // DESIGN.md: one line under the name in the home hero.
  headline: z.string().min(1),
  // The two paragraphs of the home page.
  siteText: z.array(z.string().min(1)).length(2),
});
export type About = z.infer<typeof aboutSchema>;

export const experienceSchema = z.object({
  ...entryBase,
  order: z.number().int(),
  role: z.string().min(1),
  company: z.string().min(1),
  // The home page shows only its years.
  period: z.string().min(1),
  // The one short text of the home page.
  siteText: z.string().min(1),
});
export type Experience = z.infer<typeof experienceSchema>;

const projectText = {
  ...entryBase,
  title: z.string().min(1),
  summary: z.string().min(1),
  story: z.string().min(1),
};

// One repository, or a group of several with a translated line for each
// (ADR-0044). Not `slug`: the content loader takes that key as the entry id.
export const projectSchema = z.union([
  z.object({
    ...projectText,
    repository: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  }),
  z.object({
    ...projectText,
    group: z.string().regex(/^[a-z0-9-]+$/),
    descriptions: z.record(z.string(), z.string().min(1)),
  }),
]);
export type ProjectNarrative = z.infer<typeof projectSchema>;

/** What identifies a narrative: its repository, or its group. */
export function projectKey(
  narrative: { repository: string } | { group: string },
): string {
  return "repository" in narrative ? narrative.repository : narrative.group;
}

export function localeEntries<T extends { data: { locale: Locale } }>(
  entries: T[],
  locale: Locale,
): T[] {
  return entries.filter((entry) => entry.data.locale === locale);
}
