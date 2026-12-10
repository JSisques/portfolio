---
# Source: the repository description and its ADRs (2026-12-10).
locale: en
visibility: both
repository: "JSisques/portfolio"
title: "jsisques.net"
summary: "This website: a portfolio in Spanish and English, with the CV PDF generated from the same content."
story: "I build it with Astro, strict TypeScript and Tailwind CSS on Cloudflare, test first. AI agents write the code following a documented workflow, and every decision is recorded as an ADR in the repository."
notes:
  - label: "Why Astro: ADR-0004"
    href: "https://github.com/JSisques/portfolio/blob/main/docs/adr/0004-astro-as-web-framework.md"
  - label: "The CV comes from the content: ADR-0029"
    href: "https://github.com/JSisques/portfolio/blob/main/docs/adr/0029-cv-generated-from-site-content.md"
  - label: "Rules for agents: ADR-0030"
    href: "https://github.com/JSisques/portfolio/blob/main/docs/adr/0030-agent-instructions-and-workflow-docs.md"
---

## The problem

I wanted a personal website that shows how I work instead of only claiming it. A portfolio is usually a closed shop window: you cannot see how it was made or why it is the way it is. On top of that, keeping the website and the CV by hand ends in two versions of my career that do not match.

## What it does

- Presents who I am, my experience and my projects, in Spanish and English, with the same URL in both languages except for the prefix.
- Shows the projects with real GitHub data (language, stars, last update) and a translated text of my own for each one.
- Generates the CV as a PDF, in both languages, from the same content as the website.
- Includes a contact form protected by Cloudflare Turnstile that stores nothing: the message is sent by email.

## How it was built

Astro, strict TypeScript and Tailwind CSS, with pnpm. The site is published on Cloudflare Workers and also as a container image on GHCR, from the same code with two build targets.

AI agents write it following a workflow documented in the repository itself: a single `AGENTS.md` with the rules for any agent, a task document per feature in `odd/tasks/`, and mandatory TDD: every behavior starts with a failing test. New decisions are never taken by an agent on its own: they are proposed, I approve them, and they are recorded as ADRs.

Every pull request goes through formatting, linting, type checking, unit and integration tests with Vitest, end-to-end tests with Playwright, Lighthouse audits that require 100 in accessibility, best practices and SEO, and a build of the container image. Every pull request gets its own preview deployment.

## Decisions

Every relevant decision is recorded as an ADR in [`docs/adr/`](https://github.com/JSisques/portfolio/tree/main/docs/adr). Some of the ones that shape it most:

- **GitHub data at build time.** If the GitHub API fails, the build fails and the last good deployment stays; a broken projects section is never published ([ADR-0036](https://github.com/JSisques/portfolio/blob/main/docs/adr/0036-fail-build-on-github-api-failure.md)).
- **One source for the website and the CV.** Each entry declares whether it is shown on the website, on the CV, or on both ([ADR-0029](https://github.com/JSisques/portfolio/blob/main/docs/adr/0029-cv-generated-from-site-content.md)).
- **Security headers and a strict CSP defined in one place**, with inline scripts allowed only by hash ([ADR-0033](https://github.com/JSisques/portfolio/blob/main/docs/adr/0033-security-headers-csp-codeql.md)).
- **Automated versions with release-please** from Conventional Commits ([ADR-0011](https://github.com/JSisques/portfolio/blob/main/docs/adr/0011-release-please-versioning.md)).

## Status

It is live at [jsisques.net](https://jsisques.net) and keeps growing: this detail page is one of the latest additions.
