---
title: "Build calendar: data model"
owner: Javier Plaza Sisqués
sources:
  - src/activity/types.ts
  - src/activity/calendar.ts
  - src/activity/github.ts
  - src/activity/dates.ts
  - src/components/BuildSection.astro
verified: e14abf5
status: current
---

# Data model

```mermaid
erDiagram
    Activity ||--o{ Contribution : holds
    Calendar ||--|{ CalendarDay : has
    CalendarDay ||--o{ Contribution : groups
    Activity ||--|| Calendar : "drawn as"
    Contribution {
        string date
        string repository
        string name
        string url
        int commits
    }
    Activity {
        string end
        list contributions
    }
    Calendar {
        list days
        int leading
        list months
        int commits
        int repositories
        int selected
    }
    CalendarDay {
        string date
        int commits
        list repositories
    }
```

## Data dictionary

Dates are UTC days written as `YYYY-MM-DD`.

| Entity.field                             | Meaning                                                                | Written by                                  |
| ---------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------- |
| `Contribution.date`                      | Day of the commits                                                     | `src/activity/github.ts:parseContributions` |
| `Contribution.repository`, `name`, `url` | `owner/name`, short name, `https` URL                                  | same                                        |
| `Contribution.commits`                   | Commits that day, 0 or more                                            | same                                        |
| `Activity.end`                           | Last day of the calendar: the build date, or the fixture's             | `src/activity/load.ts:loadActivity`         |
| `CalendarDay.commits`                    | Sum over repositories                                                  | `src/activity/calendar.ts:buildCalendar`    |
| `CalendarDay.repositories`               | Contributions, most commits first, then by name                        | same                                        |
| `Calendar.days`                          | 365 days ending on `end`                                               | same                                        |
| `Calendar.leading`                       | Empty cells so that rows start on Monday                               | same                                        |
| `Calendar.months`                        | Per week column, the first day of a month that starts in it, or `null` | same                                        |
| `Calendar.commits`, `repositories`       | Totals shown in the introduction                                       | same                                        |
| `Calendar.selected`                      | Last day with commits, or the last day                                 | same                                        |

Contributions outside the window, or with 0 commits, are ignored.

## Levels

`src/activity/calendar.ts:level`:

| Level | Commits in the day |
| ----- | ------------------ |
| 0     | 0                  |
| 1     | 1 to 9             |
| 2     | 10 to 29           |
| 3     | 30 to 69           |
| 4     | 70 or more         |

## Embedded in the page

The section carries what the browser needs on `data-` attributes:

| Attribute       | Content                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `data-start`    | Date of the first day                                                                                                                       |
| `data-empty`    | Localized text for a day without commits                                                                                                    |
| `data-activity` | JSON: `repositories` is a list of `[name, url]`; `days` maps a day index to `[repository index, commits]` pairs, only for days with commits |

Only public repositories reach the page. Classification: [data-classification.md](../../security/data-classification.md).

## Retention

Nothing is kept outside the build output.
