// Calendar texts, shared by the server render and the browser script. Dates
// are UTC days.

export function formatNumber(locale: string, value: number): string {
  // Spanish leaves four digits ungrouped by default; the design groups them.
  return new Intl.NumberFormat(locale, { useGrouping: "always" }).format(value);
}

/** "commit" is the same word in both languages. */
export function commitLabel(locale: string, commits: number): string {
  return `${formatNumber(locale, commits)} ${commits === 1 ? "commit" : "commits"}`;
}

export function formatDay(
  locale: string,
  date: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, {
    ...options,
    timeZone: "UTC",
  }).format(new Date(date));
}

export function longDate(locale: string, date: string): string {
  return formatDay(locale, date, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Accessible name of a day of the grid. */
export function dayName(locale: string, date: string, commits: number): string {
  return `${formatDay(locale, date, { day: "numeric", month: "long" })}: ${commitLabel(locale, commits)}`;
}
