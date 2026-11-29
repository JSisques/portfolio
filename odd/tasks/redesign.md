# Redesign: home page composition

Objective: rework the home page composition so it no longer reads as dated, keeping DESIGN.md palette, typography, and dials (ENERGY 2 / RHYTHM 2 / MOTION 1).
Branch: `feat/redesign`. Delivery: `ask-on-risk`. Test runner: Vitest (`pnpm test`), Playwright (`pnpm test:e2e`).

## Specs

- S1. Hero: the name as the single focal point in display size, the `about.headline` line, and two actions: write to me (`#contact`, the only accent-filled element) and download the CV PDF for the current locale.
- S2. Header: anchors to the home sections that are rendered (never to a missing section, antislop R-24), the language switcher, and the theme toggle. Hidden anchors on small screens are not tap targets.
- S3. Editorial grid on desktop: section heading column, content column, and margin notes beside the text they annotate.
- S4. Experience reads as a timeline: period, role, company, with a marker per role.
- S5. Projects are a divided list, not boxed cards; GitHub facts on one line; stars shown only when greater than 0.
- S6. Contact breaks the grid into two columns on desktop: direct links left, form right; inputs on the page background; no horizontal overflow on mobile.
- S7. Footer with a link to the source code.
- S8. Both themes pass the axe audit; no horizontal overflow at 320px; all quality gates pass.

## Tasks

| ID  | Specs  | Route  | Status | Evidence |
| --- | ------ | ------ | ------ | -------- |
| T1  | S1, S2 | inline | done   | see L3   |
| T2  | S3, S4 | inline | done   | see L3   |
| T3  | S5     | inline | done   | see L3   |
| T4  | S6, S7 | inline | done   | see L3   |
| T5  | S8     | inline | done   | see L3   |

## Log

- L1 (2026-11-29, user): "Mira la web https://pr-23-jsisques-net-preview.javierplazasisques.workers.dev/es/ es horrible necesitamos mejorar el disño muchisimo, usa la ia de antislpo, Los colores me gustan pero parece una página del año 2000"
- L2 (2026-11-29): audit against antislop: no focal point, uniform section rhythm, margin notes detached from text, experience and projects read as raw data, contact without hierarchy, no footer. Plan approved by the user ("Si"). No real photo exists yet, so the hero ships without a photo slot rather than a placeholder presented as final.
- L3 (2026-11-29): RED observed for 7 new tests (schema headline, hero, stars hidden at 0, nav anchors only to rendered sections, footer source link). GREEN: `pnpm test` 238 passed; `pnpm check`, `pnpm lint`, `pnpm format:check` pass; `pnpm test:e2e` 75 passed (axe in both themes, no overflow at 320px). Visual check at 1440px light/dark and 390px light. Two e2e specs adapted to the new layout: header tap targets count only visible elements; desktop margin notes are measured against the text block instead of `main`. `pdfPath` moved to `src/cv/paths.ts` so pages do not load Playwright.
