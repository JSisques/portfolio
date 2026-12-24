---
title: "41. Project detail pages"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 41. Project detail pages

- Status: Accepted (slug rule amended by ADR-0044, layout by ADR-0046)
- Date: 2026-12-10

## Context

The vision asks that each project explain how it was built: harnesses, workflow, and decisions (`docs/vision.md`). The home page shows each featured project as one row with a single `story` paragraph (ADR-0038), which cannot hold that depth. The owner asked for a page per project, reached by clicking the project, built from a shared template.

## Decision

- Every featured project has a detail page at `/<locale>/projects/<slug>/`. The slug is the repository name (`JSisques/agent-radar` gives `agent-radar`), identical in both languages (ADR-0026).
- The project narrative moves from YAML to Markdown: one file per repository and locale (`src/content/projects/<locale>/<slug>.md`). The frontmatter keeps the existing fields (title, summary, story, notes, visibility); the body is the detailed text of the page.
- The body follows one template of second-level sections, documented in `docs/project-page-template.md`: the problem, what it does, how it was built, decisions, and status.
- The page shows the same GitHub facts and links as the home row (ADR-0002, ADR-0005), the screenshot when the owner provides one (ADR-0039), the body, and the margin notes.
- The home row keeps its summary and story, and its title links to the detail page.
- A featured project without a body in a locale fails the build, the same as a missing narrative (ADR-0036).
- Markdown code blocks are not syntax highlighted: the highlighter writes inline styles, which the CSP blocks (ADR-0033).

## Consequences

- Each project has its own URL, title, and description, so it can be shared and indexed.
- The detail URLs are public; changing a slug later is a breaking change (ADR-0011).
- Every featured project needs a written body in both languages before it can be featured.
- The CV keeps using the frontmatter only (ADR-0029); the body is site-only.
