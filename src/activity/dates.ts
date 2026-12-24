// The calendar works on UTC days written as `YYYY-MM-DD`.

/** Days the calendar covers, ending on the build date. */
export const CALENDAR_DAYS = 365;

export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: string, days: number): string {
  return isoDay(new Date(Date.parse(day) + days * 86_400_000));
}
