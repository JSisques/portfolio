---
title: "47. Remove the CV"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 47. Remove the CV

- Status: Accepted
- Date: 2026-12-24

## Context

The hero offered a CV PDF generated from the site content (ADR-0029). The owner wants a site that represents him, not one that asks for a job, and `docs/vision.md` already says the site is not optimized for job hunting. Whoever wants to contact him has his email and LinkedIn. The CV also had a cost: every build needed a headless browser, and each text had a long version for the CV and a short one for the site.

## Decision

Supersedes ADR-0029.

- The site publishes no CV. The hero has one action, writing to the owner.
- The generator, its template, its font (Source Sans 3), and the content only the CV used are removed: education, responsibilities, impact, and the long about texts. Git history keeps them.
- Content entries no longer declare a visibility, because the site is the only place that shows them.

## Consequences

- Only the end-to-end tests need a Chromium installation. The site, the container image, and the deploys build without one.
- The exact months stay in the experience content, but the site shows only years.
