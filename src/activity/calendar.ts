import { addDays, CALENDAR_DAYS } from "./dates.js";
import type { Activity, Contribution } from "./types.js";

// The calendar as drawn: one column per week, Monday first.

export interface CalendarDay {
  date: string;
  commits: number;
  /** Most commits first. */
  repositories: Contribution[];
}

export interface Calendar {
  days: CalendarDay[];
  /** Empty cells before the first day, so that rows start on Monday. */
  leading: number;
  /** Per week column, the first day of the month starting in it, if any. */
  months: (string | null)[];
  commits: number;
  repositories: number;
  /** Index of the day whose detail shows first. */
  selected: number;
}

/** The five shades of the approved design (ADR-0042). */
export function level(commits: number): number {
  if (commits === 0) return 0;
  if (commits < 10) return 1;
  if (commits < 30) return 2;
  return commits < 70 ? 3 : 4;
}

export function buildCalendar({ end, contributions }: Activity): Calendar {
  const days: CalendarDay[] = Array.from({ length: CALENDAR_DAYS }, (_, i) => ({
    date: addDays(end, i + 1 - CALENDAR_DAYS),
    commits: 0,
    repositories: [],
  }));
  const byDate = new Map(days.map((day) => [day.date, day]));
  const names = new Set<string>();
  for (const contribution of contributions) {
    const day = byDate.get(contribution.date);
    if (!day || contribution.commits === 0) continue;
    day.commits += contribution.commits;
    day.repositories.push(contribution);
    names.add(contribution.repository);
  }
  for (const day of days) {
    day.repositories.sort(
      (a, b) => b.commits - a.commits || a.name.localeCompare(b.name),
    );
  }
  const leading = (new Date(days[0]!.date).getUTCDay() + 6) % 7;
  const months: (string | null)[] = Array.from(
    { length: Math.ceil((CALENDAR_DAYS + leading) / 7) },
    () => null,
  );
  days.forEach(({ date }, i) => {
    if (date.endsWith("-01")) months[Math.floor((i + leading) / 7)] = date;
  });
  const active = days.findLastIndex((day) => day.commits > 0);
  return {
    days,
    leading,
    months,
    commits: days.reduce((sum, day) => sum + day.commits, 0),
    repositories: names.size,
    selected: active === -1 ? CALENDAR_DAYS - 1 : active,
  };
}
