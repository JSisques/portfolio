---
title: Non-functional requirements
owner: Javier Plaza Sisqués
sources:
  - lighthouserc.json
  - tests/e2e/home.spec.ts
  - tests/e2e/contact.spec.ts
  - src/styles/contrast.test.ts
  - src/contact/validate.ts
  - src/security/headers.ts
  - src/activity/dates.ts
  - src/activity/github.ts
  - Dockerfile
  - playwright.config.ts
  - .github/workflows/**
  - renovate.json
verified: e14abf5
status: current
---

# Non-functional requirements

## Limits set in code or configuration

| Area                                          | Limit                                                                             | Source                                                |
| --------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Lighthouse accessibility, best practices, SEO | Score 1                                                                           | `lighthouserc.json`                                   |
| Lighthouse performance                        | Score 0.95 or more, 3 runs, 6 URLs                                                | `lighthouserc.json`                                   |
| Accessibility rules                           | No axe violations for `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`      | `tests/e2e/home.spec.ts`, `tests/e2e/contact.spec.ts` |
| Color contrast                                | 4.5 for text pairs, 3 for the focus color                                         | `src/styles/contrast.test.ts`                         |
| Contact input                                 | Name 1 to 100, email up to 254, message 1 to 5000 characters                      | `src/contact/validate.ts`                             |
| HSTS                                          | `max-age=31536000; includeSubDomains`, no `preload`                               | `src/security/headers.ts`                             |
| Calendar range                                | 365 days, read in 28-day windows                                                  | `src/activity/dates.ts`, `src/activity/github.ts`     |
| Calendar API caps                             | Build fails at 100 repositories in a window, or more than 100 days per repository | `src/activity/github.ts:parseContributions`           |
| Container healthcheck                         | `GET /es/`; interval 30 s, timeout 3 s, start period 5 s, 3 retries               | `Dockerfile`                                          |
| CI job timeout                                | CodeQL 30 minutes; other jobs set none                                            | `.github/workflows/`                                  |
| End-to-end timeouts                           | 30 s per test, 120 s to start the server, 2 retries in CI                         | `playwright.config.ts`                                |
| CI artifacts                                  | Playwright and Lighthouse reports kept 14 days                                    | `.github/workflows/ci.yml`                            |
| Deploy smoke check                            | 5 retries, 10 s apart                                                             | `.github/workflows/deploy.yml`                        |
| Dependency update age                         | 1 day before Renovate proposes it                                                 | `renovate.json`                                       |

The repository sets no request body limit, no rate limit, and no timeout on GitHub or Turnstile calls. See the [threat model](../security/threat-model.md).

## Targets not defined

| Area                  | Target                            |
| --------------------- | --------------------------------- |
| Availability (SLO)    | TBD (owner: Javier Plaza Sisqués) |
| Latency               | TBD (owner: Javier Plaza Sisqués) |
| Data retention        | TBD (owner: Javier Plaza Sisqués) |
| Backups (RPO and RTO) | TBD (owner: Javier Plaza Sisqués) |

## Open questions

- What availability and latency targets apply? (owner: Javier Plaza Sisqués)
- How long are received emails and logs kept? (owner: Javier Plaza Sisqués)
- What must be recoverable besides Git, for example Cloudflare and GitHub settings? (owner: Javier Plaza Sisqués)
