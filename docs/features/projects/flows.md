---
title: "Projects: flows"
owner: Javier Plaza Sisqués
sources:
  - src/projects/**
  - src/pages/[lang]/index.astro
  - src/pages/[lang]/projects/[slug].astro
  - src/components/ProjectDetail.astro
  - playwright.config.ts
verified: e14abf5
status: current
---

# Flows

## Build of the home page and detail pages

```mermaid
sequenceDiagram
    autonumber
    participant P as Home or slug page
    participant L as loadRepositoryData
    participant G as GitHub REST API
    participant C as projects collection
    participant J as buildProjects
    P->>L: featured repositories
    alt GITHUB_DATA_FIXTURE set
        L->>L: read and validate the file
    else
        L->>G: GET /repos/owner/name, in parallel
        G-->>L: repository
    end
    L-->>P: data or build failure
    P->>C: entries of the locale
    P->>J: featured, narratives, data, locale
    J-->>P: projects or build failure
    P->>P: detail only, check body and split sections
```

- `GITHUB_TOKEN` is optional here: without it the requests are unauthenticated.
- No timeout, retry, or cache is set in this code.

> Inferred: each home locale and the detail page route load the data separately, so one build reads each repository more than once.

## What fails the build

| Condition                                                            | Pages  | Code                                                                     |
| -------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------ |
| GitHub request fails, answers non-OK, or returns an unexpected shape | both   | `src/projects/github.ts:fetchRepository`                                 |
| Fixture unreadable, not JSON, or an entry missing or invalid         | both   | `src/projects/load.ts`, `src/projects/github.ts:repositoriesFromFixture` |
| Front matter does not match the schema                               | both   | `src/content.config.ts`                                                  |
| No narrative for a featured project in a locale                      | both   | `src/projects/build.ts:buildProjects`                                    |
| No description for a repository of a group in a locale               | both   | `src/projects/build.ts:buildProjects`                                    |
| Empty page body                                                      | detail | `src/projects/detail.ts:projectEntry`                                    |
| Body without exactly five `##` headings                              | detail | `src/projects/sections.ts:projectSections`                               |

A missing screenshot does not fail the build. Exact messages: [errors.md](../../operations/errors.md).

A failed build publishes nothing, so the last deployment stays ([ADR-0036](../../adr/0036-fail-build-on-github-api-failure.md)). See [deploy-and-rollback.md](../../operations/deploy-and-rollback.md).

## Fixture seam

`GITHUB_DATA_FIXTURE` is a path to a JSON file that replaces the API, keyed by `owner/name` with `RepositoryData` values. It wins over the token. The same file also feeds the [build calendar](../build-calendar/flows.md). Playwright uses `tests/e2e/fixtures/github.json`; so do the CI Lighthouse and container builds. Variables: [config.md](../../operations/config.md).
