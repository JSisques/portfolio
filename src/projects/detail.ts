import type { Locale } from "../i18n/locales.js";

interface NarrativeEntry {
  data: { repository: string; locale: Locale };
  body?: string;
}

// ADR-0041: a featured project without a Markdown body in a locale fails the
// build, the same as a missing narrative (ADR-0036).
export function projectEntry<T extends NarrativeEntry>(
  entries: readonly T[],
  repository: string,
  locale: Locale,
): T {
  const entry = entries.find(
    (e) => e.data.repository === repository && e.data.locale === locale,
  );
  if (!entry) {
    throw new Error(
      `Project narrative for ${repository} is missing in locale ${locale}`,
    );
  }
  if (!entry.body?.trim()) {
    throw new Error(
      `Project page body for ${repository} is empty in locale ${locale}`,
    );
  }
  return entry;
}
