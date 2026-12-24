# Project pages redesign

Objective: a new layout for `/<locale>/projects/<slug>/` within the navy direction (issue #42, ADR-0042).
Branch: `feat/project-pages-redesign`. Test runner: Vitest (`pnpm test`), Playwright (`pnpm test:e2e`).

## Specs

- S1. "A layout that belongs to the navy direction (ADR-0042) and makes each project easy to scan."
- S2. "It works for a project with one repository and for one with several (ADR-0044), with and without a screenshot."
- S3. "The owner approves a proposal in `design/` before any code changes."
- S4. "Accessibility, small screens and both themes keep passing the existing checks."
- S5. Current defect: "The menu on these pages has no links to the home sections, only language and theme."
- S6. `[REAL DATA]` in homelab and agent-radar (the agents used to build them): "The owner needs to provide it."

## Tasks

- T1 (S1-S3): proposals in `design/project-pages/`. Route: inline. Done.
- T2 (S1, S2, S4, S5): implement the approved layout, with its ADR, tests, and `DESIGN.md`. Route: inline. Done.
- T3 (S6): replace `[REAL DATA]` with the owner's answer. Route: inline. Done.

## Log

- L1 (2026-12-24, user): "Mergea limpia y sigue con la 42"
- L2 (2026-12-24): proposals `01-bandas.html`, `02-indice.html`, and `03-decisiones.html` in `design/project-pages/`, with the real Spanish texts of three projects. axe passes in both themes; no overflow at 320 px.
- L3 (2026-12-24, user): chose "1. Bandas", keep the texts and the five sections, and a screenshot of this website only, taken by the agent, also shown in its column of the home. The other artboards are alternatives.
- L4 (2026-12-24, user), on removing the screenshot from the home, the agents used to build agent-radar and homelab, and opening the pull request: "1. si. 2. con gentle-shell utilizando odd . 3. si"
