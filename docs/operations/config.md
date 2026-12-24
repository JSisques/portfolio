---
title: Configuration
owner: Javier Plaza Sisqués
sources:
  - wrangler.jsonc
  - Dockerfile
  - .github/workflows/**
  - src/server/main.ts
  - src/contact/**
  - src/build/target.ts
  - src/projects/load.ts
  - src/activity/load.ts
  - src/components/ContactSection.astro
  - src/layouts/BaseLayout.astro
  - playwright.container.config.ts
  - tests/container/**
verified: e14abf5
status: current
---

# Configuration

Owner setup steps are in [contact form](../contact-form.md). Container runtime variables, with their defaults and effects, are in [container](../container.md#run-it). The repository has no `.env.example`.

## Contact and server (runtime)

| Name                                                              | Default                                 | Effect                                                 | Required in                                                      | Secret                          | Read by                                     |
| ----------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------- | ------------------------------- | ------------------------------------------- |
| `MAIL_ADAPTER`                                                    | log only                                | `cloudflare`, `smtp`, or `log`                         | `cloudflare` in production, `log` in previews (`wrangler.jsonc`) | no                              | `src/contact/select.ts`                     |
| `SEND_EMAIL` (binding)                                            | none                                    | Cloudflare delivery                                    | production                                                       | no                              | `src/contact/select.ts`                     |
| `CONTACT_RECIPIENT`                                               | none                                    | Inbox that receives messages                           | production, container with `smtp`                                | yes                             | `src/contact/select.ts`, `adapters/smtp.ts` |
| `MAIL_FROM`                                                       | none                                    | Sender address                                         | production, container with `smtp`                                | yes                             | `src/contact/select.ts`, `adapters/smtp.ts` |
| `TURNSTILE_SECRET_KEY`                                            | none                                    | Token verification; without it, 502                    | production, previews (test value), container                     | yes (not the public test value) | `src/contact/endpoint.ts`                   |
| `TURNSTILE_SITE_KEY`                                              | test key                                | Replaces the site key in served pages                  | container                                                        | no                              | `src/server/main.ts`                        |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | see [container](../container.md#run-it) | SMTP connection                                        | container with `smtp`                                            | `SMTP_PASS` (and `SMTP_USER`)   | `src/contact/adapters/smtp.ts`              |
| `HOST`, `PORT`                                                    | `0.0.0.0`, `8080`                       | Listening address; `PORT` also used by the healthcheck | container                                                        | no                              | `src/server/main.ts`, `Dockerfile`          |
| `DIST_DIR`                                                        | `../../dist/`                           | Build output to serve                                  | optional                                                         | no                              | `src/server/main.ts`                        |
| `ASSETS` (binding)                                                | none                                    | Static assets of the Worker                            | Worker                                                           | no                              | Astro Cloudflare adapter (`wrangler.jsonc`) |
| `NODE_ENV`                                                        | `production` in the image               | Node runtime mode                                      | container                                                        | no                              | `Dockerfile`                                |

`src/server/main.ts` sets `ASTRO_NODE_AUTOSTART=disabled` itself.

## Build time

| Name                            | Default      | Effect                                                                                              | Required in           | Secret | Read by                                        |
| ------------------------------- | ------------ | --------------------------------------------------------------------------------------------------- | --------------------- | ------ | ---------------------------------------------- |
| `BUILD_TARGET`                  | `cloudflare` | `cloudflare` or `node`; other values fail                                                           | `node` for the image  | no     | `astro.config.mjs`, `src/build/target.ts`      |
| `GITHUB_TOKEN`                  | none         | Authenticates REST and GraphQL. REST works without it; the calendar needs GraphQL, so it is omitted | calendar builds       | yes    | `src/projects/load.ts`, `src/activity/load.ts` |
| `GITHUB_DATA_FIXTURE`           | none         | Reads GitHub data from a file; test seam                                                            | tests, CI container   | no     | same files; `Dockerfile` build argument        |
| `PUBLIC_TURNSTILE_SITE_KEY`     | test key     | Site key compiled into pages                                                                        | production            | no     | `src/components/ContactSection.astro`          |
| `PUBLIC_CF_WEB_ANALYTICS_TOKEN` | none         | Adds the analytics beacon                                                                           | production (optional) | no     | `src/layouts/BaseLayout.astro`                 |
| `HUSKY`                         | unset        | `0` skips Git hooks in the image build                                                              | image                 | no     | `Dockerfile`                                   |

## GitHub Actions

| Name                                            | Kind                               | Used by                       | Effect                                                       |
| ----------------------------------------------- | ---------------------------------- | ----------------------------- | ------------------------------------------------------------ |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | secret, `production` and `preview` | `deploy.yml`, `preview.yml`   | Wrangler authentication                                      |
| `TURNSTILE_SITE_KEY`                            | variable, `production`             | `deploy.yml`                  | Becomes `PUBLIC_TURNSTILE_SITE_KEY`; deploy stops without it |
| `CF_WEB_ANALYTICS_TOKEN`                        | variable, `production`             | `deploy.yml`                  | Becomes `PUBLIC_CF_WEB_ANALYTICS_TOKEN`; warns without it    |
| `RELEASE_PLEASE_TOKEN`                          | secret                             | `release-please.yml`          | Release PR, tag, and release                                 |
| `GITHUB_TOKEN`                                  | provided by Actions                | build, deploy, preview, image | GitHub data, releases, comments, GHCR login                  |
| `CONTAINER_TURNSTILE_SITE_KEY`                  | job `env`, fake value              | `ci.yml`, `tests/container/`  | Checks the runtime key swap                                  |

`CONTAINER_URL` (default `http://localhost:8080`) points the container tests at a server (`playwright.container.config.ts`). `CI` changes Playwright retries and reporters.

## Local

`pnpm dev` reads Worker secrets from `.dev.vars` (ignored by Git); the test secret is given in the [README](../../README.md#contact-form).
