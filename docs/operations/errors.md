---
title: Error catalog
owner: Javier Plaza Sisqués
sources:
  - src/contact/**
  - src/components/contact-form.ts
  - src/i18n/ui.ts
  - src/server/**
  - src/build/target.ts
  - src/projects/**
  - src/activity/**
  - .github/workflows/deploy.yml
  - .github/workflows/preview.yml
  - astro.config.mjs
verified: e14abf5
status: current
---

# Error catalog

## `POST /api/contact`

| Answer                                                            | Cause                                                | Visitor sees (`src/i18n/ui.ts`)                                                                                                          | Retry                                 |
| ----------------------------------------------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `200 {"status":"sent"}`                                           | Delivered, or discarded by the log adapter           | "Your message has been sent. I will reply to the address provided." / "Tu mensaje se ha enviado. Te responderé a la dirección indicada." | no                                    |
| `400 {"status":"invalid","fields":[...]}`                         | Field rules, or an unreadable body (lists all three) | "Please check the highlighted fields." / "Revisa los campos marcados."                                                                   | after fixing                          |
| `403 {"status":"spam"}`                                           | Missing or rejected token, or siteverify failed      | "We could not verify that you are human. Please try again." / "No se ha podido comprobar que eres humano. Inténtalo de nuevo."           | yes                                   |
| `403` plain text `Cross-site POST form submissions are forbidden` | Astro origin check                                   | "The message could not be sent. Please try again." / "No se ha podido enviar el mensaje. Inténtalo de nuevo."                            | not from another site                 |
| `502 {"status":"error"}`                                          | Missing setting or delivery failure                  | same as above                                                                                                                            | only for a temporary delivery failure |
| `500`, empty (container only)                                     | Unhandled handler error                              | same as above                                                                                                                            | unknown                               |
| No answer                                                         | Network failure                                      | same as above                                                                                                                            | yes                                   |

Causes of 502 are logged with the prefix `contact endpoint:`; see [contact form troubleshooting](../contact-form.md#troubleshooting). While sending, the form shows "Sending your message…" / "Enviando tu mensaje…".

> Inferred: without JavaScript the browser posts the form natively and shows the raw JSON; with no Turnstile token a valid submission gets 403.

## Build failures

| Message pattern                                                                                                                  | Source                               | Retry helps                    |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------ |
| `Unknown BUILD_TARGET: <value> (expected cloudflare or node)`                                                                    | `src/build/target.ts`                | no                             |
| `Failed to fetch repository <repo> from the GitHub API`                                                                          | `src/projects/github.ts`             | if temporary                   |
| `GitHub API returned HTTP <status> for repository <repo>`                                                                        | `src/projects/github.ts`             | if temporary (rate limit, 5xx) |
| `Invalid GitHub API response for repository <repo>`                                                                              | `src/projects/github.ts`             | no                             |
| `Missing fixture entry for repository <repo>`, `Invalid fixture entry for repository <repo>`                                     | `src/projects/github.ts`             | no                             |
| `GitHub data for <repo> is missing`                                                                                              | `src/projects/build.ts`              | no                             |
| `Project narrative for <key> is missing in locale <locale>`                                                                      | `src/projects/build.ts`, `detail.ts` | no                             |
| `Project description for <repo> is missing in locale <locale>`                                                                   | `src/projects/build.ts`              | no                             |
| `Project page body for <key> is empty in locale <locale>`                                                                        | `src/projects/detail.ts`             | no                             |
| `Project page for <slug> must have the five sections of docs/project-page-template.md`                                           | `src/projects/sections.ts`           | no                             |
| `Failed to fetch contributions from the GitHub API`                                                                              | `src/activity/github.ts`             | if temporary                   |
| `GitHub API returned HTTP <status> for the contributions query`, `GitHub API contributions query: <messages>`                    | `src/activity/github.ts`             | if temporary                   |
| `Invalid GitHub contributions response`                                                                                          | `src/activity/github.ts`             | no                             |
| `GitHub contributions may be truncated: a window returned 100 repositories`, `GitHub contribution days are truncated for <repo>` | `src/activity/github.ts`             | no                             |
| `Missing or invalid activity in the GitHub data fixture`                                                                         | `src/activity/load.ts`               | no                             |

Warning, build continues: `GITHUB_TOKEN is not set: the build calendar is omitted from this build.` (`src/activity/load.ts`).

## Deploy and preview workflows

| Message                                                              | Workflow      | Meaning and retry                                                        |
| -------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------ |
| `Tag must look like v1.2.3.`                                         | `deploy.yml`  | Fix the dispatch input.                                                  |
| `<tag> is not a published release.`                                  | `deploy.yml`  | Choose a published release, or retry if GitHub failed.                   |
| `No published release yet; nothing to deploy.` (notice)              | `deploy.yml`  | Success, nothing deployed.                                               |
| `Set the TURNSTILE_SITE_KEY variable in the production environment.` | `deploy.yml`  | Set it, then run again.                                                  |
| `Set the CF_WEB_ANALYTICS_TOKEN variable ...` (warning)              | `deploy.yml`  | Deploys without analytics.                                               |
| Smoke check `curl` failure                                           | `deploy.yml`  | The new version is already live. See [rollback](deploy-and-rollback.md). |
| `The Preview has no URL. ...`                                        | `preview.yml` | Enable `workers.dev` and Preview URLs on the preview Worker.             |

A failed build in `deploy.yml` deploys nothing, so the previous version stays.

## Container startup and runtime

| Message or symptom                                                                      | Source                                                                 | Effect                |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | --------------------- |
| `TURNSTILE_SITE_KEY is not set: the contact form uses the Turnstile test key` (warning) | `src/server/main.ts`                                                   | Starts.               |
| `Invalid TURNSTILE_SITE_KEY`                                                            | `src/server/site-key.ts`                                               | Does not start.       |
| Module not found under `DIST_DIR`                                                       | `src/server/main.ts`                                                   | Does not start.       |
| `node server: <error>`                                                                  | `src/server/listener.ts`                                               | Request answered 500. |
| `ERR_INVALID_URL` from `listener.ts`                                                    | [threat model](../security/threat-model.md#e-container-behind-a-proxy) | Process exits.        |

SMTP settings are checked at the first valid submission, not at startup: `Missing <name> for the smtp mail adapter`, `Invalid SMTP_PORT for the smtp mail adapter: <value>`, answered 502.
