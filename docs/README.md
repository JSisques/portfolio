# jsisques.net — documentation

The personal website and portfolio of Javier Plaza Sisqués: a bilingual static site built with Astro, plus one endpoint that delivers the contact form by email. Production runs on Cloudflare Workers; the same site is also published as a container image.

## Start here

- [Run it locally](../README.md#getting-started): install and start the site.
- [Vision](vision.md): purpose, audience, and scope.
- [System context](architecture/c4-context.md): the system, its users, the external services, and its two deployables.
- [Glossary](glossary.md): the exact meaning of each term.
- [How this project is built](workflow.md): from decision to release.

## Features

| Feature                                             | What it does                                                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [Contact](features/contact/README.md)               | Delivers a visitor's message by email. [Flows](features/contact/flows.md)                                          |
| [Projects](features/projects/README.md)             | Shows the featured projects. [Data](features/projects/data.md), [flows](features/projects/flows.md)                |
| [Build calendar](features/build-calendar/README.md) | Shows a year of public commits. [Data](features/build-calendar/data.md), [flows](features/build-calendar/flows.md) |
| [Site content](features/site-content/README.md)     | About, experience, languages, and themes.                                                                          |

## Architecture

- [Deployment](architecture/deployment.md): environments and the path from a pull request to production.
- [Non-functional requirements](architecture/nfr.md): the limits that exist today and the targets nobody has set.

## Operations

- [Deploy and rollback](operations/deploy-and-rollback.md): publish, verify, and go back.
- [Configuration](operations/config.md): every variable, secret, and binding.
- [Errors](operations/errors.md): what can fail, and what to do.
- [Contact form setup](contact-form.md): one-time production setup and delivery test.
- [Container image](container.md): tags, variables, and local use.

## Security

- [Threat model](security/threat-model.md): threats, current protections, and known gaps.
- [Data classification](security/data-classification.md): what data the site handles and where it goes.

## Writing content

- [Project page template](project-page-template.md): the structure of a project page.
- [Design direction](../DESIGN.md): the visual rules.

## What does not exist

- **Authentication:** the site has no accounts.
- **API contract:** `POST /api/contact` is internal to the site; its answers are in [Errors](operations/errors.md).
- **Database and lifecycle diagrams:** the site stores nothing and no entity has a status.
- **Runbooks:** there are no alerts or recorded incidents to base them on.

## Decisions

| ADR                                                                 | Status                                                       | Decision                                                    |
| ------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------- |
| [0001](adr/0001-record-architecture-decisions.md)                   | Accepted                                                     | Record architecture decisions                               |
| [0002](adr/0002-hybrid-project-data-source.md)                      | Accepted                                                     | Hybrid project data source                                  |
| [0003](adr/0003-internationalization-spanish-default.md)            | Accepted                                                     | Internationalization: Spanish default, English secondary    |
| [0004](adr/0004-astro-as-web-framework.md)                          | Accepted                                                     | Astro as web framework                                      |
| [0005](adr/0005-github-data-fetched-at-build-time.md)               | Accepted                                                     | GitHub data fetched at build time                           |
| [0006](adr/0006-cloudflare-hosting.md)                              | Accepted                                                     | Cloudflare for hosting                                      |
| [0007](adr/0007-contact-form-delivery-cloudflare-email.md)          | Accepted                                                     | Contact form delivery through Cloudflare Email Service      |
| [0008](adr/0008-public-contact-address-email-routing.md)            | Accepted                                                     | Public contact address through Email Routing                |
| [0009](adr/0009-pnpm-package-manager.md)                            | Accepted                                                     | pnpm as package manager                                     |
| [0010](adr/0010-conventional-commits.md)                            | Accepted                                                     | Conventional Commits                                        |
| [0011](adr/0011-release-please-versioning.md)                       | Accepted                                                     | Releases and versioning with release-please                 |
| [0012](adr/0012-deploy-on-release.md)                               | Accepted                                                     | Production deploys on release                               |
| [0013](adr/0013-portable-container-image-ghcr.md)                   | Accepted                                                     | Portable container image on GitHub Container Registry       |
| [0014](adr/0014-mail-delivery-port-and-adapters.md)                 | Accepted                                                     | Mail delivery behind a port with platform adapters          |
| [0015](adr/0015-tdd-with-vitest.md)                                 | Accepted                                                     | Test-driven development with Vitest                         |
| [0016](adr/0016-playwright-e2e.md)                                  | Accepted                                                     | Playwright for end-to-end tests                             |
| [0017](adr/0017-tailwind-css.md)                                    | Accepted                                                     | Tailwind CSS for styling                                    |
| [0018](adr/0018-typescript-eslint-prettier.md)                      | Accepted                                                     | TypeScript strict, ESLint, and Prettier                     |
| [0019](adr/0019-git-hooks-with-husky.md)                            | Accepted                                                     | Git hooks with Husky                                        |
| [0020](adr/0020-pull-requests-and-squash-merge.md)                  | Accepted                                                     | Pull requests to main with squash merge                     |
| [0021](adr/0021-preview-deployments-per-pull-request.md)            | Accepted                                                     | Preview deployments per pull request                        |
| [0022](adr/0022-continuous-integration-checks.md)                   | Accepted                                                     | Continuous integration checks                               |
| [0023](adr/0023-accessibility-and-performance-gates.md)             | Accepted                                                     | Accessibility and performance as CI gates                   |
| [0024](adr/0024-english-for-technical-artifacts.md)                 | Accepted                                                     | English for technical artifacts                             |
| [0025](adr/0025-cloudflare-web-analytics.md)                        | Accepted                                                     | Cloudflare Web Analytics                                    |
| [0026](adr/0026-url-structure-locale-prefixes.md)                   | Accepted                                                     | URL structure with locale prefixes and English slugs        |
| [0027](adr/0027-dual-licensing-code-and-content.md)                 | Accepted                                                     | Dual licensing: MIT code, reserved personal content         |
| [0028](adr/0028-light-and-dark-themes.md)                           | Accepted                                                     | Light and dark themes with system default and manual toggle |
| [0029](adr/0029-cv-generated-from-site-content.md)                  | Superseded by ADR-0047                                       | CV generated from site content                              |
| [0030](adr/0030-agent-instructions-and-workflow-docs.md)            | Accepted                                                     | Agent instructions and workflow documentation               |
| [0031](adr/0031-node-26-lts.md)                                     | Accepted                                                     | Node.js 26 LTS                                              |
| [0032](adr/0032-renovate-pinned-dependencies-automerge.md)          | Accepted                                                     | Renovate with pinned dependencies and automerge             |
| [0033](adr/0033-security-headers-csp-codeql.md)                     | Accepted                                                     | Security headers, Content Security Policy, and CodeQL       |
| [0034](adr/0034-self-hosted-fonts.md)                               | Accepted                                                     | Self-hosted fonts                                           |
| [0035](adr/0035-cloudflare-workers-static-assets.md)                | Accepted                                                     | Cloudflare Workers with static assets                       |
| [0036](adr/0036-fail-build-on-github-api-failure.md)                | Accepted                                                     | Fail the build when GitHub data cannot be fetched           |
| [0037](adr/0037-nodemailer-smtp-adapter.md)                         | Accepted                                                     | nodemailer for the SMTP mail adapter                        |
| [0038](adr/0038-bolder-visual-direction.md)                         | Superseded by ADR-0042                                       | Bolder visual direction                                     |
| [0039](adr/0039-color-bands-motion-full-width-and-contact-icons.md) | Superseded by ADR-0042                                       | Color bands, subtle motion, full width, and contact icons   |
| [0040](adr/0040-jsisques-brand-mark.md)                             | Accepted (color superseded by ADR-0042)                      | JSisques brand mark                                         |
| [0041](adr/0041-project-detail-pages.md)                            | Accepted (slug rule amended by ADR-0044, layout by ADR-0046) | Project detail pages                                        |
| [0042](adr/0042-marino-visual-direction.md)                         | Accepted                                                     | "Marino" visual direction                                   |
| [0043](adr/0043-build-calendar-data.md)                             | Accepted                                                     | Build calendar data                                         |
| [0044](adr/0044-projects-with-several-repositories.md)              | Accepted                                                     | Projects with several repositories                          |
| [0045](adr/0045-home-sections-fill-the-viewport.md)                 | Accepted                                                     | Home sections fill the viewport                             |
| [0046](adr/0046-project-pages-in-bands.md)                          | Accepted                                                     | Project pages in bands                                      |
| [0047](adr/0047-remove-the-cv.md)                                   | Accepted                                                     | Remove the CV                                               |
| [0048](adr/0048-architecture-documentation.md)                      | Accepted                                                     | Architecture documentation with staleness metadata          |

## Keeping this current

Each document lists the code it describes (`sources`) and the commit on `main` where it was last checked (`verified`), as decided in [ADR-0048](adr/0048-architecture-documentation.md). The `architecture-docs` agent skill reports what changed since (`check`) and brings documents up to date (`update`).
