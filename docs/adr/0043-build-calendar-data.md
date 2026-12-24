---
title: "43. Build calendar data"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 43. Build calendar data

- Status: Accepted
- Date: 2026-12-24

## Context

The home page shows a calendar of the commits of the last year (issue #37, ADR-0042). GitHub data is read at build time (ADR-0005) and a failing API must not publish a broken site (ADR-0036). The contributions of a user are only exposed by the GraphQL API, which requires a token. Depending on the token, the API can also return private repositories.

## Decision

- **Source.** GitHub GraphQL, `contributionsCollection.commitContributionsByRepository` of user JSisques, for the 365 days ending on the build date (UTC). The year is queried as consecutive windows of 28 days, aliases of a single request, so that neither the 100-repository nor the 100-day limit truncates data. If a limit is reached anyway, the build fails.
- **Privacy.** Only public repositories are published. Private entries are dropped as soon as the response is read, before totals or any other processing: no private name or count reaches the site or the build log.
- **Refresh.** At build time only. The daily scheduled deploy (ADR-0012) keeps it current.
- **Token.** With `GITHUB_TOKEN`, any HTTP, GraphQL, network, or shape error fails the build. Without it, the build prints one warning and omits the section and its header link, so building the site needs no token.
- **Tests.** The `GITHUB_DATA_FIXTURE` file holds the API responses and the end date under `activity`; no test calls GitHub.

## Consequences

- A build without a token succeeds but has no calendar. CI, preview, deploy, and container builds pass the workflow token.
- The calendar can be up to about a day old.
- Commits are dated as GitHub reports them, and only those GitHub counts as contributions appear.
