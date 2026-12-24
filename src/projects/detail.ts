import type { Locale } from "../i18n/locales.js";
import { projectKey } from "../content/schemas.js";

interface NarrativeEntry {
  data: ({ repository: string } | { group: string }) & { locale: Locale };
  body?: string;
}

// ADR-0041: a featured project without a Markdown body in a locale fails the
// build, the same as a missing narrative (ADR-0036).
export function projectEntry<T extends NarrativeEntry>(
  entries: readonly T[],
  key: string,
  locale: Locale,
): T {
  const entry = entries.find(
    (e) => projectKey(e.data) === key && e.data.locale === locale,
  );
  if (!entry) {
    throw new Error(
      `Project narrative for ${key} is missing in locale ${locale}`,
    );
  }
  if (!entry.body?.trim()) {
    throw new Error(
      `Project page body for ${key} is empty in locale ${locale}`,
    );
  }
  return entry;
}
