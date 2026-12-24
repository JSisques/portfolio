---
title: "48. Architecture documentation with staleness metadata"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 48. Architecture documentation with staleness metadata

- Status: Accepted
- Date: 2026-12-24

## Context

ADRs explain why each decision was made, but no document described the system as it is today: its external systems, data, flows, configuration, and risks. That knowledge was spread over the README, two guides, and the code. A description also goes stale without anyone noticing when the code changes.

## Decision

- `docs/` describes the current system: `architecture/`, `security/`, `operations/`, one folder per feature in `features/`, and `glossary.md`. `docs/README.md` is the map. Existing documents keep their paths.
- Every statement comes from code, configuration, or the owner. What nobody has decided is written as `TBD` under **Open questions**, never invented.
- Every document except `docs/README.md` starts with front matter: `title`, `owner`, `sources`, `verified`, and `status`. `sources` lists the code the document describes. `verified` is the commit on `main` at which it was last checked against those sources.
- Existing ADRs get front matter too. Their text does not change, and ADR-0001 still applies: accepted ADRs are immutable. Their `sources` list is empty, because a decision does not go stale when code changes. The `Status` line of the ADR stays authoritative; `status: superseded` in the front matter only mirrors it.
- The threat model states known gaps openly. The repository is public, so the code already shows them.
- A change to code updates the documents that list it in `sources`, in the same pull request.

## Alternatives considered

- **Front matter only on new documents:** leaves the 47 existing ADRs untouched, but the staleness check would always report them.
- **Mitigations only in the threat model:** would hide from readers what the code already shows.

## Consequences

- A reader can understand the system without reading the code first, and can see which documents to trust.
- Each code change can carry a documentation cost.
- Pull requests are squash-merged (ADR-0020), so commits of a branch do not reach `main`. `verified` therefore names a commit already on `main`, and a document changed together with its sources is reported as stale until its `verified` is updated in a later change.
- Nothing in CI checks the metadata. The check is the script of the `architecture-docs` agent skill, which is not part of this repository.
