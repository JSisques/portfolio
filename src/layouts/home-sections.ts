import type { Locale } from "../i18n/locales.js";
import { t } from "../i18n/ui.js";

export interface Section {
  id: string;
  label: string;
}

/** The sections of the home page in order, for the header of every page. */
export const homeSections = (locale: Locale): Section[] => [
  { id: "about", label: t(locale, "aboutHeading") },
  { id: "projects", label: t(locale, "projectsHeading") },
  { id: "build", label: t(locale, "navBuild") },
  { id: "experience", label: t(locale, "experienceHeading") },
  { id: "contact", label: t(locale, "navContact") },
];
