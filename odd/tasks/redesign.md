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
- S10. Color bands (ADR-0039): experience on an ink band, projects on the surface band, contact on the accent; every band keeps WCAG AA in both themes.
- S11. Project images: a screenshot at `src/assets/personal/projects/<repository name>.<ext>` is shown, optimized, with the project title as alt text; without one the project is text only.
- S12. Motion (MOTION 2): sections fade and rise once on entering the viewport; content in view on load, no-JS visitors, and `prefers-reduced-motion: reduce` never see hidden content; project rows shift slightly on hover.
- S13. "Y esto deberían ser iconos hello@jsisques.net LinkedIn github.com/JSisques": the three contact links are icon links with accessible names.
- S15. "Y habría que meter el proyecto de homelab tambien": `JSisques/homelab` is a featured project (design phase, said as such).
- S14. "Y tambien que la web ocupe todo el ancho de la pantalla": no centered maximum width; side margins only.

## Tasks

| ID  | Specs    | Route  | Status | Evidence |
| --- | -------- | ------ | ------ | -------- |
| T1  | S1, S2   | inline | done   | see L3   |
| T2  | S3, S4   | inline | done   | see L3   |
| T3  | S5       | inline | done   | see L3   |
| T4  | S6, S7   | inline | done   | see L3   |
| T5  | S8       | inline | done   | see L3   |
| T6  | S9       | inline | done   | see L5   |
| T7  | S10, S14 | inline | done   | see L8   |
| T8  | S11      | inline | done   | see L8   |
| T9  | S12      | inline | done   | see L8   |
| T10 | S13      | inline | done   | see L8   |

## Log

- L1 (2026-11-29, user): "Mira la web https://pr-23-jsisques-net-preview.javierplazasisques.workers.dev/es/ es horrible necesitamos mejorar el disño muchisimo, usa la ia de antislpo, Los colores me gustan pero parece una página del año 2000"
- L2 (2026-11-29): audit against antislop: no focal point, uniform section rhythm, margin notes detached from text, experience and projects read as raw data, contact without hierarchy, no footer. Plan approved by the user ("Si"). No real photo exists yet, so the hero ships without a photo slot rather than a placeholder presented as final.
- L3 (2026-11-29): RED observed for 7 new tests (schema headline, hero, stars hidden at 0, nav anchors only to rendered sections, footer source link). GREEN: `pnpm test` 238 passed; `pnpm check`, `pnpm lint`, `pnpm format:check` pass; `pnpm test:e2e` 75 passed (axe in both themes, no overflow at 320px). Visual check at 1440px light/dark and 390px light. Two e2e specs adapted to the new layout: header tap targets count only visible elements; desktop margin notes are measured against the text block instead of `main`. `pdfPath` moved to `src/cv/paths.ts` so pages do not load Playwright.
- L4 (2026-11-29, user): "Puff sigue sin convencerme nada", then "Te paso referencias mejor: https://rezaghz.com/ https://dennissnellenberg.com/ https://watracz.com/". Owner confirmed a portrait is possible and approved the direction recorded in ADR-0038.
- L5 (2026-11-29): RED observed for the labeled photo slot. GREEN: `pnpm test` 239 passed, `pnpm check`, `pnpm lint` exit 0, `pnpm test:e2e` 75 passed. Visual check at 1440px light and dark and 390px. Only the Archivo weight axis ships (35 KB). Source Serif 4 removed, CV headings move to Archivo. Pending: the portrait (`src/assets/personal/portrait.*`) and project screenshots from the owner.
- L6 (2026-11-29, user): "Rellenemos los real data", source: the owner's LinkedIn profile export. Filled about, four experience entries (Supply Nexus's three junior roles merged), two CV-only studies, both project narratives, and the LinkedIn URL, in ES and EN (EN translated). No metrics added beyond the profile. `pnpm test` 239, `pnpm test:e2e` 75, `check`, `lint`, `format:check` pass.
- L7 (2026-11-29, user): "Pufff hay algo del diseño que sigue sin convencerme la web es muy plana". Chosen levers: project images, subtle motion (MOTION 2), color bands. Then: "Y esto deberían ser iconos hello@jsisques.net LinkedIn github.com/JSisques" and "Y tambien que la web ocupe todo el ancho de la pantalla". Recorded in ADR-0039. No README in the repositories has a screenshot, so project images need the owner's screenshots.
- L8 (2026-11-29, user): "Y habría que meter el proyecto de homelab tambien", "Tambien falta diseñar un logo y un favicon o algo" (logo needs the owner's confirmation, antislop R-23, not built yet). Done: ink and surface bands (new `--dark-ink` #0e0d0b for the dark theme, contrast pinned in `contrast.test.ts`), full width with `page-gutter`, contact icon links, optional project screenshots, scroll reveal and hover shift (MOTION 2), homelab featured. RED observed for contact icons and project image; the reveal spec was written before the script but not run in between. GREEN: `pnpm test` 242, `pnpm test:e2e` 78 (e2e now default to reduced motion; `reveal.spec.ts` runs with motion), `check`, `lint`, `format:check` pass. Visual check at 1440 light/dark, 1920, 390.
- L9 (2026-11-29, user): "Se corta abría que centrar verticalemente lo de javier plaza sisques los botones de ese hero y todo" (screenshot at 1855x900). Reproduced: the CV button ended at 972px on a 900px screen (RED in `home.spec.ts`). Fix: the hero fills the first screen (`min-h-hero`), text centered, photo capped with `max-h-hero`. GREEN: `pnpm test:e2e` 80, unit, `check`, `lint`, `format:check` pass; visual check at 1855x900 and 1280x720.
- L10 (2026-11-29, user): "Mi nombre en redes y tal es JSisques"; chose "JSisques + favicon JS" (ADR-0040). Then: "El tema oscuro falla el boton" (screenshot: dark theme, label "Tema oscuro" with no visible state). Done: header wordmark JSisques, favicon SVG with outlined Archivo Black glyphs plus 180 px touch icon in `public/personal/`, visible switch on the theme toggle. RED observed for the brand (`base-layout.test.ts`) and the switch (`theme.spec.ts`). GREEN: unit, `pnpm test:e2e` 81, `check`, `lint`, `format:check` pass; favicon served as `image/svg+xml`; header checked in both themes.
- L11 (2026-11-29, user): "Esta mal planteado no podria texto en lo de tema claro oscuro simplemente un switch". The toggle is now a bare switch: no visible text, `aria-label` and `title` carry the label. RED observed in `theme.spec.ts`; GREEN: unit, `pnpm test:e2e` 82, `check`, `lint`, `format:check` pass.
- L12 (2026-11-29, user): "Y hay que mejorar el footer". Footer on the ink band: JSisques wordmark at poster scale (`text-display`), section links plus back to top (`#top` on the header), bottom line with copyright of the build year, source code and ADR links. RED observed in `base-layout.test.ts`; GREEN: unit 247, `pnpm test:e2e` 82, `check`, `lint`, `format:check` pass; visual check at 1440 light/dark and 390.
- L13 (2026-11-29, user): "Que has hecho" (screenshot: the poster-scale wordmark fills the footer at 1866 px); chose "Pie compacto". The footer is one compact ink band: small wordmark, inline section links and back to top, bottom line. `text-display` utility removed. Unit, `pnpm test:e2e` 82, `check`, `lint`, `format:check` pass; visual check at 1866 and 390 (dark).
