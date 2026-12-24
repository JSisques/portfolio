---
title: "Feature: projects"
owner: Javier Plaza Sisqués
sources:
  - src/projects/**
  - src/components/ProjectsSection.astro
  - src/components/ProjectDetail.astro
  - src/components/ProjectFacts.astro
  - src/pages/[lang]/projects/[slug].astro
  - src/content/projects/**
verified: e14abf5
status: current
---

# Projects

Shows the owner's featured projects to visitors: translated text from the repository plus facts read from GitHub at build time.

- A projects section on the home page.
- One detail page per project and locale, at `/<locale>/projects/<slug>/`.
- One project can group several repositories.

How to write a project page: [project-page-template.md](../../project-page-template.md).

## Components (C4 level 3)

```mermaid
flowchart TB
    github["GitHub REST API (external)"]
    subgraph build["Astro build"]
        featured["featured.ts"]
        load["loadRepositoryData"]
        content["projects collection"]
        join["buildProjects"]
        home["ProjectsSection"]
        page["slug page"]
        detail["ProjectDetail"]
        sections["projectSections"]
    end
    featured --> join
    load -->|"HTTPS"| github
    load --> join
    content --> join
    join --> home
    join --> page --> detail --> sections
```

| Component     | Responsibility                                  | Code                                                                           |
| ------------- | ----------------------------------------------- | ------------------------------------------------------------------------------ |
| Featured list | Which projects and groups, in order             | `src/projects/featured.ts`                                                     |
| GitHub loader | Repository facts, or the fixture                | `src/projects/load.ts`, `src/projects/github.ts`                               |
| Join          | Narrative plus facts per locale                 | `src/projects/build.ts:buildProjects`                                          |
| Body check    | A page body must exist                          | `src/projects/detail.ts:projectEntry`                                          |
| Section split | Five layouts from the Markdown body             | `src/projects/sections.ts:projectSections`                                     |
| Screenshots   | Match an image file to a repository             | `src/projects/images.ts:projectImages`                                         |
| Home section  | Groups first at full width, the rest in columns | `src/components/ProjectsSection.astro`                                         |
| Detail page   | Route, layout, next project                     | `src/pages/[lang]/projects/[slug].astro`, `src/components/ProjectDetail.astro` |

## Depends on / used by

- Uses: the GitHub REST API at build time, the `projects` content collection.
- Used by: the home page and the detail pages. Nothing is fetched at request time.

## Known limits

- A grouped project never shows a screenshot: images are keyed by repository, and the page looks a group up by its slug.
- The build checks that a body has five second-level headings, not their text or order. Text before the first one is not rendered.

## See also

[Data](data.md) · [Flows](flows.md) · [Configuration](../../operations/config.md) · ADRs: [0002](../../adr/0002-hybrid-project-data-source.md), [0005](../../adr/0005-github-data-fetched-at-build-time.md), [0036](../../adr/0036-fail-build-on-github-api-failure.md), [0041](../../adr/0041-project-detail-pages.md), [0044](../../adr/0044-projects-with-several-repositories.md), [0046](../../adr/0046-project-pages-in-bands.md)
