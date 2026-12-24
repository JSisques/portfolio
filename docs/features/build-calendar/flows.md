---
title: "Build calendar: flows"
owner: Javier Plaza Sisqués
sources:
  - src/activity/**
  - src/components/BuildSection.astro
  - src/pages/[lang]/index.astro
  - src/styles/global.css
verified: e14abf5
status: current
---

# Flows

## Build

```mermaid
sequenceDiagram
    autonumber
    participant H as Home page
    participant L as loadActivity
    participant G as GitHub GraphQL API
    H->>L: once for both locales
    alt GITHUB_DATA_FIXTURE set
        L->>L: parse the recorded collections
        L-->>H: activity
    else no GITHUB_TOKEN
        L-->>H: null, with a warning
        H->>H: omit the section and its link
    else token set
        L->>G: one query, one alias per 28-day window
        G-->>L: commits by repository and day
        L->>L: drop private, check truncation
        L-->>H: activity
    end
```

- The year is split into windows of 28 days (the last one is shorter) to stay under the API limits. All go in one request.
- Private entries are dropped after reading only their `isPrivate` flag. A network error is replaced by a fixed message so that it cannot quote the token. GraphQL error messages from GitHub are passed through.
- No timeout and no retry.

## Failures

Each of these fails the build:

| Condition                                                         | Code                                        |
| ----------------------------------------------------------------- | ------------------------------------------- |
| Request fails, non-OK status, GraphQL errors, or unexpected shape | `src/activity/github.ts:fetchActivity`      |
| A window returns 100 repositories (may be truncated)              | `src/activity/github.ts:parseContributions` |
| A public repository has more pages of days                        | `src/activity/github.ts:parseContributions` |
| Fixture without a valid `activity`                                | `src/activity/load.ts:loadActivity`         |

A missing token is not a failure: the build succeeds without the calendar. Messages: [errors.md](../../operations/errors.md). Variables: [config.md](../../operations/config.md).

## In the browser

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant S as initCalendar
    participant D as Grid and detail
    S->>D: read data attributes
    V->>D: click a day or press an arrow
    D->>S: event
    S->>D: move the pressed and focusable day
    S->>D: replace the detail text
```

- Up and down move one day, left and right one week, stopping at the ends. An arrow also moves focus.
- One day of the grid is in the tab order.
- Text is written with `textContent`.
- Without JavaScript the grid and the initial detail are complete.
- On narrow screens the grid scrolls sideways and starts at the latest days.
