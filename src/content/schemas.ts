import { z } from "astro/zod";
import { locales, type Locale } from "../i18n/locales.js";

// ADR-0029: one source for the site and the CV; each entry declares where it
// is shown.
export const visibilitySchema = z.enum(["site", "cv", "both"]);
export type Visibility = z.infer<typeof visibilitySchema>;

export function isVisibleOnSite(visibility: Visibility): boolean {
  return visibility !== "cv";
}

export function isVisibleOnCv(visibility: Visibility): boolean {
  return visibility !== "site";
}

// DESIGN.md: margin notes always link to something real (an ADR, a pull
// request, a repository), so only absolute https URLs are accepted.
export const marginNoteSchema = z.object({
  label: z.string().min(1),
  href: z.url({ protocol: /^https$/ }),
});
export type MarginNote = z.infer<typeof marginNoteSchema>;

const entryBase = {
  locale: z.enum(locales),
  visibility: visibilitySchema,
  notes: z.array(marginNoteSchema).default([]),
};

export const aboutSchema = z.object({
  ...entryBase,
  // DESIGN.md: one line under the name in the home hero.
  headline: z.string().min(1),
  // ADR-0029: the two paragraphs of the home page. The CV prints the fields
  // below.
  siteText: z.array(z.string().min(1)).length(2),
  summary: z.string().min(1),
  stack: z.string().min(1),
  workingStyle: z.string().min(1),
});
export type About = z.infer<typeof aboutSchema>;

export const experienceSchema = z.object({
  ...entryBase,
  order: z.number().int(),
  role: z.string().min(1),
  company: z.string().min(1),
  // The CV prints it as written; the home page shows only its years.
  period: z.string().min(1),
  // The one short text of the home page (ADR-0029).
  siteText: z.string().min(1),
  responsibilities: z.array(z.string().min(1)).min(1),
  impact: z.array(z.string().min(1)).min(1),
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

// CV-only data (ADR-0029): the site has no education section.
export const educationSchema = z.object({
  ...entryBase,
  order: z.number().int(),
  degree: z.string().min(1),
  institution: z.string().min(1),
  period: z.string().min(1),
});
export type Education = z.infer<typeof educationSchema>;

interface LocalizedEntry {
  data: { locale: Locale; visibility: Visibility };
}

export function siteEntries<T extends LocalizedEntry>(
  entries: T[],
  locale: Locale,
): T[] {
  return entries.filter(
    (e) => e.data.locale === locale && isVisibleOnSite(e.data.visibility),
  );
}

export function cvEntries<T extends LocalizedEntry>(
  entries: T[],
  locale: Locale,
): T[] {
  return entries.filter(
    (e) => e.data.locale === locale && isVisibleOnCv(e.data.visibility),
  );
}
