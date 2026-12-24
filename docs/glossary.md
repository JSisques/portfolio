---
title: Glossary
owner: Javier Plaza Sisqués
sources:
  - src/projects/**
  - src/activity/**
  - src/content/schemas.ts
  - src/contact/**
  - src/build/target.ts
  - src/i18n/locales.ts
  - .github/workflows/**
verified: e14abf5
status: current
---

# Glossary

## Content

| Term             | Meaning                                                                                                                                                   | Not to be confused with                                                     | In code                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------- |
| Featured project | A project the owner chose to show: one repository, or a project group. The list order is the display order, except that the home page shows groups first. | Any public repository of the owner                                          | `src/projects/featured.ts:featuredProjects`          |
| Project group    | One featured project backed by several repositories, with its own slug.                                                                                   | A GitHub organization                                                       | `src/projects/featured.ts:ProjectGroup`              |
| Narrative        | The owner's translated text about a project: title, summary, story, notes, and the page body.                                                             | Repository facts, which come from GitHub                                    | `src/content/schemas.ts:projectSchema`               |
| Repository facts | Language, stars, last push, and links, read from GitHub at build time.                                                                                    | Narrative                                                                   | `src/projects/types.ts:RepositoryData`               |
| Margin note      | A labeled `https` link to something real, such as an ADR or a pull request.                                                                               | A footnote                                                                  | `src/content/schemas.ts:marginNoteSchema`            |
| Build calendar   | The home section with the owner's public commits over 365 days.                                                                                           | A build of the site                                                         | `src/activity/`, `src/components/BuildSection.astro` |
| Activity         | The public commits the build calendar draws, and its last day.                                                                                            | Web Analytics, which measures visits                                        | `src/activity/types.ts:Activity`                     |
| Contribution     | The commits of one public repository on one UTC day.                                                                                                      | GitHub's wider meaning, which also counts issues, pull requests and reviews | `src/activity/types.ts:Contribution`                 |
| Locale           | A site language: `es` (default) or `en`. It is the first segment of every page URL.                                                                       |                                                                             | `src/i18n/locales.ts`                                |

## Contact form

| Term         | Meaning                                                                                  | Not to be confused with                              | In code                                     |
| ------------ | ---------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------- |
| Mail port    | The interface the contact handler uses to send a message.                                | A network port                                       | `src/contact/port.ts:MailPort`              |
| Mail adapter | An implementation of the mail port: `cloudflare`, `smtp`, or `log`. `log` never sends.   | The Astro adapter, which defines where the site runs | `src/contact/adapters/`                     |
| Site key     | The public Turnstile key in the page.                                                    | Secret key: private, used by the endpoint            | `src/contact/site-key.ts`                   |
| Test key     | Cloudflare's public Turnstile keys that always pass. Previews and local builds use them. | The production keys                                  | `src/contact/site-key.ts`, `wrangler.jsonc` |

## Delivery

| Term         | Meaning                                                                                           | Not to be confused with                              | In code                                                  |
| ------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------- |
| Build target | Where a build will run: `cloudflare` (default) or `node`.                                         | An environment, such as preview or production        | `src/build/target.ts:buildTarget`                        |
| Worker       | The Cloudflare program that answers `/api/contact`. The pages are static assets served beside it. | A web worker in the browser                          | `wrangler.jsonc`, `src/contact/routes/cloudflare.ts`     |
| Preview      | A temporary deployment of one pull request on a separate Worker.                                  | `pnpm preview`, which serves the build locally       | `.github/workflows/preview.yml`                          |
| Daily deploy | The scheduled job that rebuilds the latest release, so GitHub data stays fresh.                   | A release: the daily deploy never publishes new code | `.github/workflows/deploy.yml`                           |
| Fixture      | A file with GitHub data that replaces the API in tests.                                           |                                                      | `tests/e2e/fixtures/github.json`, `src/projects/load.ts` |
