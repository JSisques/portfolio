# Project detail pages

Objective: one detail page per featured project, built from a shared template, linked from the home row (ADR-0041).
Branch: `feat/project-pages` (based on `origin/main` b1d77ab). Delivery: one squash-merged PR (`single-pr`). Runners: Vitest (`pnpm test`), Playwright (`pnpm test:e2e`).

## Specs

- **S1** "deberíamos crear páginas propias para los proyectos? (...) clickas y está la página de detalle del proyecto donde se explica detalladamente (podríamos hacer una plantilla)". Each featured project has a page at `/<locale>/projects/<slug>/` in both locales, reached by clicking the project on the home page.
- **S2** "podríamos hacer una plantilla": every detail page uses one component, and the body follows one documented section template (`docs/project-page-template.md`).
- **S3** Featured projects: "De momento porfolio homelab y agent radar". The featured list is unchanged.
- **S4** "Hazme la plantilla, ve preguntandome o con lo que sabes de los proyectos rellenalo tu": the bodies are written from the public repositories (READMEs, ADRs). Facts only the owner knows use `[REAL DATA]` (AGENTS.md: never fabricate).
- **S5** A featured project without a body in a locale fails the build (ADR-0041, ADR-0036).

## Tasks

| ID  | Specs      | Title                                                                                    | Route  | Status | Risk | Commit  |
| --- | ---------- | ---------------------------------------------------------------------------------------- | ------ | ------ | ---- | ------- |
| T1  | S1, S2     | ADR-0041 and the body template doc                                                       | inline | done   | none | cea2439 |
| T2  | S1, S2, S5 | Markdown collection, slug, detail component and route, home link, tests (unit, int, e2e) | inline | done   | none | 4395c9e |
| T3  | S3, S4     | Bodies for portfolio, homelab, agent-radar in es and en                                  | inline | done   | none | 4395c9e |

## Log

- **L1** (2026-12-10) "Hay una cosa que no me convence, deberíamos crear páginas propias para los proyectos? Te cuadra? Es decir clickas y está la página de detalle del proyecto donde se explica detalladamente (podríamos hacer una plantilla)"
- **L2** (2026-12-10) "De momento porfolio homelab y agent radar"
- **L3** (2026-12-10) "Hazme la plantilla, ve preguntandome o con lo que sabes de los proyectos rellenalo tu"
- **L4** Sources for T3: `JSisques/homelab` README (v0.2.1 in README, v0.3.3 latest release), `JSisques/agent-radar` README and ADR list, this repository's ADRs. The current homelab `story` ("todavía no hay código") is outdated; T3 updates it.
- **L5** T2 and T3 implemented inline. RED observed (6 failing tests in `build.test.ts`, `projects-section.test.ts`, missing `detail.ts` and `ProjectDetail.astro`; then 1 failing in `paths.test.ts` for the trailing slash), then GREEN. `localizePath` now keeps a trailing slash, so the switcher and hreflang alternates of `/<locale>/projects/<slug>/` match the canonical URL; inputs without one behave as before. Lighthouse audits `/es/projects/portfolio/` and `/en/projects/portfolio/` too. Evidence: `pnpm test` 264 passed, `pnpm check` 0 errors, `eslint .` exit 0, `pnpm format:check` clean, `pnpm test:e2e` (project-pages and projects specs pass; a first run failed on an ambiguous footer link in the new spec, fixed by scoping to `main header`), `pnpm test:lighthouse` exit 0 on 4 URLs, `pnpm build` exit 0. Open `[REAL DATA]`: the agents or harnesses used to build homelab and agent-radar.
- **L6** Native review assess over `b1d77ab..4395c9e` (untracked `.codegraph/` excluded): risk `medium`, `review_due: false`, `under_budget` (reason `executable_change` on `astro.config.mjs`). No review started; the slice stays pending. Next: the owner fills the two `[REAL DATA]` lines, then decides push and PR.
