# Container image on GHCR (#13)

Objective: a portable container image of the complete site, contact form included, published to `ghcr.io` (release task T13).
Branch: `ci/container-image`. Delivery: `ask-on-risk`. Test runners: Vitest (unit and integration), Playwright (end-to-end and container).

## Specs

- **S1** "Node adapter build target with the SMTP mail adapter (ADR-0013, ADR-0014)."
- **S2** "Image published to `ghcr.io`: `sha-<full commit>` on every push to `main`, `<version>` on release tags (house-radar convention)."
- **S3** "Runtime configuration through environment variables. No secrets in the image."
- **S4** "Security headers applied on this target (ADR-0033)." Issue comment: "apply the same `securityHeaders` export to every response (for example in middleware or the server entry), and add a test that asserts the headers on a container response. Do not redefine the values."
- **S5** Acceptance: "The image runs the full site, contact form included." and "Tags follow the agreed convention."
- **S6** Owner decision (L2): the SMTP adapter uses nodemailer, recorded in ADR-0037.
- **S7** Owner decision (L2): the Turnstile site key is runtime configuration. The image is built with Cloudflare's test site key and the Node server replaces it with `TURNSTILE_SITE_KEY` at startup.

## Tasks

| ID  | Specs      | Task                                                                               | Route  | Status | Commit |
| --- | ---------- | ---------------------------------------------------------------------------------- | ------ | ------ | ------ |
| T1  | S1, S6     | SMTP adapter behind the mail port, selected only on the Node target; ADR-0037      | inline | done   | see L3 |
| T2  | S1, S4, S7 | Node build target, per-target contact route, Node server with headers and site key | inline | done   | see L4 |
| T3  | S2, S3, S5 | Dockerfile, container test job in CI, publish workflow, docs                       | inline | done   | see L5 |

Route evidence: the units depend on each other (T2 needs T1, T3 needs T2), so no writer trigger applies.

## Log

- **L1** (2026-11-29) Original request: "Haz esta issue https://github.com/JSisques/portfolio/issues/13"
- **L2** (2026-11-29) Owner decisions: SMTP library "nodemailer + ADR-0037 (Recommended)"; Turnstile site key "Sustitución al arrancar (Recommended)".
- **L3** (2026-11-29) T1 done. RED: `smtp.test.ts` (module missing), the new `select.test.ts` and `endpoint.test.ts` cases (3 files failed); GREEN: `src/contact` 57 passed. `composeMail` (`src/contact/compose.ts`) is now shared by the Cloudflare and SMTP adapters. `selectMailAdapter(env, adapters)` takes the target-only `smtp` factory; without it `smtp` throws "The smtp mail adapter is not available on this build target". nodemailer 10.6.1 ships its own types.
- **L4** (2026-11-29) T2 done. RED: `site-key.test.ts`, `listener.test.ts`, `build-target.test.ts` (missing modules) and the new `security-integration.test.ts` case (`_headers` written on Node); GREEN: `pnpm test` 214 passed. `@astrojs/node` 11.1.14 in standalone mode with `ASTRO_NODE_AUTOSTART=disabled`; `src/server/main.ts` wraps its `handler`. The site-key pages are served from memory, keyed `/es`, `/es/`, `/es/index.html`. The Node build writes no `_headers` (it would be served as `/_headers`). Node probe: `/es/`, a CSS asset, and `POST /api/contact` (400) all carry every header; `data-sitekey` is the runtime key.
- **L5** (2026-11-29) T3 done. `Dockerfile` (Node 26.12.1 bookworm-slim, pnpm 12.23.0 via npm because Node 26 ships no corepack, Chromium for the CV PDFs, `GITHUB_TOKEN` as a BuildKit secret, runtime as user `node`, healthcheck on `/es/`). Docker actions pinned to commit SHAs resolved with `gh api` (setup-buildx v4.4.1, login v4.8.0, metadata v6.2.0, build-push v7.4.0). Evidence: `docker build` with the fixture, container `healthy`, `pnpm test:container` 8 passed; RED with no `TURNSTILE_SITE_KEY`: 2 failed; `docker stop` 0.3 s. `pnpm test:e2e` (Cloudflare target) 75 passed; `dist/server` has no `nodemailer`; `_headers` still written. `format:check`, `lint`, `check` (0 errors) clean; actionlint exit 0. Not run: the publish workflow (needs a push to `main`). Follow-up: the image is 939 MB, mostly `@astrojs/cloudflare` (workerd 149 MB) in production dependencies; moving it to `devDependencies` would shrink it. Pending: real SMTP delivery.
- **L6** (2026-11-29) Independent verifier: no blockers; S1-S4, S6, S7 pass, S5 partial (publish workflow only runs on a push to `main`). Fixed two follow-ups test-first (RED then GREEN, `pnpm test` 215 passed): a rejecting handler is answered 500 instead of an unhandled rejection; an empty `BUILD_TARGET` is the Cloudflare build. Open follow-ups: confirm on the first publish that the image name is lowercase (`ghcr.io/jsisques/portfolio`); encoded or doubled-slash URLs of a site-key page (for example `/es/%69ndex.html`) may get the test key; 939 MB image.
