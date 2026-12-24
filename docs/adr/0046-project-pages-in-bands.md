---
title: "46. Project pages in bands"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 46. Project pages in bands

- Status: Accepted
- Date: 2026-12-24

## Context

The detail pages (ADR-0041) got the colors and fonts of ADR-0042 but kept their first layout: one narrow column of text, half the page empty, every section alike, and a header without links to the home sections (issue #42). The owner compared three proposals in `design/project-pages/` (bands, a side index, and decisions first) and approved `01-bandas.html`, keeping the five sections and their texts.

## Decision

Amends the layout of ADR-0041. Its URLs, content files, and template stay.

- The title, summary, GitHub facts, and actions sit on the navy field. A project with several repositories (ADR-0044) lists them there as columns.
- A screenshot, when there is one, overlaps the lower edge of that field.
- Each section has its own shape: the problem in large type on the tinted band, what it does in two columns under a rule, how it was built beside its heading and decision links, the decisions as rows on the dark band, and the status.
- The page ends with a link to the next project.
- The header links to the home sections on every page.
- The build splits the HTML rendered from the Markdown body into the five sections (`src/projects/sections.ts`). The bold start of a list item becomes its heading, and the link that closes a decision reads "Read the decision" instead of an ADR number (ADR-0042).
- Screenshots are on the detail pages only: on the home, one column with a screenshot left a gap in the others. This website has a real screenshot of its home page; the other projects have none until the owner provides one.

## Consequences

- A body without exactly the five sections fails the build.
- The texts stay plain Markdown, but how a list item starts and ends now has meaning. `docs/project-page-template.md` explains it.
- The screenshot of this website has to be taken again when the home changes.
