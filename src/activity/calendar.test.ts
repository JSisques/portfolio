import { describe, expect, it } from "vitest";
import { buildCalendar, level } from "./calendar.js";
import { commitLabel, dayName, formatNumber, longDate } from "./format.js";
import type { Activity } from "./types.js";

const contribution = (date: string, name: string, commits: number) => ({
  date,
  repository: `JSisques/${name}`,
  name,
  url: `https://github.com/JSisques/${name}`,
  commits,
});

const activity: Activity = {
  end: "2026-03-31",
  contributions: [
    contribution("2025-04-01", "homelab", 1),
    contribution("2026-03-20", "homelab", 4),
    contribution("2026-03-20", "portfolio", 12),
    // Outside the 365 days: ignored.
    contribution("2025-03-31", "old", 500),
  ],
};

describe("calendar", () => {
  const calendar = buildCalendar(activity);

  it("has the 365 days ending on the end date", () => {
    expect(calendar.days).toHaveLength(365);
    expect(calendar.days[0]?.date).toBe("2025-04-01");
    expect(calendar.days.at(-1)?.date).toBe("2026-03-31");
  });

  it("starts weeks on Monday", () => {
    // 2025-04-01 is a Tuesday, 2026-03-30 a Monday.
    expect(calendar.leading).toBe(1);
  });

  it("puts each month label on the week of its first day", () => {
    expect(calendar.months).toHaveLength(53);
    expect(calendar.months[0]).toBe("2025-04-01");
    // 2025-05-01 is day 30, after one leading cell: week 4.
    expect(calendar.months[4]).toBe("2025-05-01");
    expect(calendar.months.filter(Boolean)).toHaveLength(12);
  });

  it("totals real commits and repositories", () => {
    expect(calendar.commits).toBe(17);
    expect(calendar.repositories).toBe(2);
  });

  it("lists the repositories of a day, most commits first", () => {
    const day = calendar.days.find((d) => d.date === "2026-03-20")!;
    expect(day.commits).toBe(16);
    expect(day.repositories.map((r) => [r.name, r.commits])).toEqual([
      ["portfolio", 12],
      ["homelab", 4],
    ]);
  });

  it("selects the last day with activity, or the last day without any", () => {
    expect(calendar.days[calendar.selected]?.date).toBe("2026-03-20");
    expect(
      buildCalendar({ end: "2026-03-31", contributions: [] }).selected,
    ).toBe(364);
  });

  it.each([
    [0, 0],
    [1, 1],
    [9, 1],
    [10, 2],
    [29, 2],
    [30, 3],
    [69, 3],
    [70, 4],
  ])("gives %i commits level %i", (commits, expected) => {
    expect(level(commits)).toBe(expected);
  });
});

describe("calendar formatting", () => {
  it("uses the singular and plural, and groups thousands", () => {
    expect(commitLabel("es", 0)).toBe("0 commits");
    expect(commitLabel("es", 1)).toBe("1 commit");
    expect(commitLabel("es", 4892)).toBe("4.892 commits");
    expect(commitLabel("en", 4892)).toBe("4,892 commits");
    expect(formatNumber("es", 71)).toBe("71");
  });

  it("formats dates in the locale and in UTC", () => {
    expect(longDate("es", "2026-12-24")).toBe(
      "jueves, 24 de diciembre de 2026",
    );
    expect(longDate("en", "2026-12-24")).toBe("Thursday, December 24, 2026");
    expect(dayName("es", "2026-12-24", 1)).toBe("24 de diciembre: 1 commit");
    expect(dayName("en", "2026-12-24", 2)).toBe("December 24: 2 commits");
  });
});
