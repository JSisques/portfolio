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
- S9. New direction (ADR-0038) from the owner's references https://rezaghz.com/ https://dennissnellenberg.com/ https://watracz.com/: ENERGY 3 / RHYTHM 3 / MOTION 1, Archivo headings, portrait-led hero with a labeled `[FOTO]` slot until the photo exists, full-bleed petrol contact block, varied section compositions. DESIGN.md rewritten to match.

## Tasks

| ID  | Specs  | Route  | Status | Evidence |
| --- | ------ | ------ | ------ | -------- |
| T1  | S1, S2 | inline | done   | see L3   |
| T2  | S3, S4 | inline | done   | see L3   |
| T3  | S5     | inline | done   | see L3   |
| T4  | S6, S7 | inline | done   | see L3   |
| T5  | S8     | inline | done   | see L3   |
| T6  | S9     | inline | done   | see L5   |

## Log

- L1 (2026-11-29, user): "Mira la web https://pr-23-jsisques-net-preview.javierplazasisques.workers.dev/es/ es horrible necesitamos mejorar el disño muchisimo, usa la ia de antislpo, Los colores me gustan pero parece una página del año 2000"
- L2 (2026-11-29): audit against antislop: no focal point, uniform section rhythm, margin notes detached from text, experience and projects read as raw data, contact without hierarchy, no footer. Plan approved by the user ("Si"). No real photo exists yet, so the hero ships without a photo slot rather than a placeholder presented as final.
- L3 (2026-11-29): RED observed for 7 new tests (schema headline, hero, stars hidden at 0, nav anchors only to rendered sections, footer source link). GREEN: `pnpm test` 238 passed; `pnpm check`, `pnpm lint`, `pnpm format:check` pass; `pnpm test:e2e` 75 passed (axe in both themes, no overflow at 320px). Visual check at 1440px light/dark and 390px light. Two e2e specs adapted to the new layout: header tap targets count only visible elements; desktop margin notes are measured against the text block instead of `main`. `pdfPath` moved to `src/cv/paths.ts` so pages do not load Playwright.
- L4 (2026-11-29, user): "Puff sigue sin convencerme nada", then "Te paso referencias mejor: https://rezaghz.com/ https://dennissnellenberg.com/ https://watracz.com/". Owner confirmed a portrait is possible and approved the direction recorded in ADR-0038.
- L5 (2026-11-29): RED observed for the labeled photo slot. GREEN: `pnpm test` 239 passed, `pnpm check`, `pnpm lint` exit 0, `pnpm test:e2e` 75 passed. Visual check at 1440px light and dark and 390px. Only the Archivo weight axis ships (35 KB). Source Serif 4 removed, CV headings move to Archivo. Pending: the portrait (`src/assets/personal/portrait.*`) and project screenshots from the owner.
- L6 (2026-11-29, user): "Rellenemos los real data", source: the owner's LinkedIn profile export. Filled about, four experience entries (Supply Nexus's three junior roles merged), two CV-only studies, both project narratives, and the LinkedIn URL, in ES and EN (EN translated). No metrics added beyond the profile. `pnpm test` 239, `pnpm test:e2e` 75, `check`, `lint`, `format:check` pass.
