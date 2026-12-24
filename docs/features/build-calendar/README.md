---
title: "Feature: build calendar"
owner: Javier Plaza Sisqués
sources:
  - src/activity/**
  - src/components/BuildSection.astro
  - src/pages/[lang]/index.astro
verified: e14abf5
status: current
---

# Build calendar

Shows visitors the owner's public commits of the last 365 days on the home page.

- A grid with one cell per day, shaded by number of commits.
- Choose a day to see the repositories and their commits.
- Public repositories only ([ADR-0043](../../adr/0043-build-calendar-data.md)).

## Components (C4 level 3)

```mermaid
flowchart TB
    github["GitHub GraphQL API (external)"]
    subgraph build["Astro build"]
        load["loadActivity"]
        adapter["fetchActivity and parseContributions"]
        calendar["buildCalendar"]
        section["BuildSection"]
    end
    client["initCalendar in the browser"]
    load --> adapter -->|"HTTPS"| github
    load --> section
    section --> calendar
    section -->|"HTML and data attributes"| client
```

| Component       | Responsibility                           | Code                                              |
| --------------- | ---------------------------------------- | ------------------------------------------------- |
| Loader          | Fixture, token, or nothing               | `src/activity/load.ts:loadActivity`               |
| GraphQL adapter | Query, privacy filter, truncation checks | `src/activity/github.ts`                          |
| Calendar        | Days, weeks, month labels, totals        | `src/activity/calendar.ts:buildCalendar`          |
| Section         | Server-rendered grid and first detail    | `src/components/BuildSection.astro`               |
| Browser script  | Day selection and keyboard moves         | `src/activity/client.ts:initCalendar`             |
| Formatting      | Localized dates and counts               | `src/activity/format.ts`, `src/activity/dates.ts` |

## Depends on / used by

- Uses: the GitHub GraphQL API at build time, with `GITHUB_TOKEN`.
- Used by: the home page. Detail pages use `hasActivity` to decide whether the header links to it.

The data is as old as the last deploy. See [deploy-and-rollback.md](../../operations/deploy-and-rollback.md).

## Open questions

- Which contributions the workflow token used in CI returns, compared with a personal token of the owner: TBD (owner: Javier Plaza Sisqués).

## See also

[Data](data.md) · [Flows](flows.md) · [Errors](../../operations/errors.md) · [Configuration](../../operations/config.md) · [Data classification](../../security/data-classification.md)
