---
title: "44. Projects with several repositories"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 44. Projects with several repositories

- Status: Accepted
- Date: 2026-12-24

## Context

ADR-0041 ties one project to one repository: the slug, the facts, the narrative and the CV link all come from it. The owner asked to show `ddd-kit`, `nestjs-kit` and `react-kit` as a single featured project.

## Decision

Amends ADR-0041: the slug is the repository name only for a project with one repository.

- A featured project is one repository, or a group with its own slug and an ordered list of repositories (`src/projects/featured.ts`). The first group is `typescript-kits`.
- A group's narrative is `src/content/projects/<locale>/<slug>.md`, with `group` (the slug) and one translated line per repository (`descriptions`) instead of `repository`. The key is not `slug`, which the content loader takes as the entry id.
- A group states the language all its repositories share, or none, and the latest update of them. Stars and links are shown per repository.
- A repository of a group without GitHub data or without its line fails the build, naming it (ADR-0036).
- A group leads the projects section of the home page at full width, with a link to each repository. Its detail page lists each with its facts and links. A group has no screenshot on the home page.
- A group can be on the CV (ADR-0029): it is listed before the single-repository projects, with its title, its summary and a link to each of its repositories.

## Consequences

- Single-repository projects keep their slug, URL, facts and CV entry.
