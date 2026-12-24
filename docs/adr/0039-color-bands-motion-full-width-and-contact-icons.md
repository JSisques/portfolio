---
title: "39. Color bands, subtle motion, full width, and contact icons"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: superseded
---

# 39. Color bands, subtle motion, full width, and contact icons

- Status: Superseded by ADR-0042
- Date: 2026-11-29

## Context

After ADR-0038 the owner still found the home page flat: every section sits on the same background, there is no imagery yet, and nothing moves. The owner chose three levers: color bands, project images, and subtle motion. The owner also asked for the direct contact links to be icons and for the site to use the full width of the screen.

## Decision

- **Color bands.** Sections alternate full-bleed backgrounds: the experience sits on an ink band (the dark palette inside the light theme, the dark surface inside the dark theme), the projects on the warm surface, and the contact on the accent (ADR-0038). Each band redefines the semantic color tokens, so every component inside keeps its contrast without per-component overrides.
- **Motion moves to MOTION 2.** Sections fade and rise once as they enter the viewport, and project rows shift slightly on hover. Content already in view on load is never hidden, nothing is hidden without JavaScript, and `prefers-reduced-motion: reduce` disables both. Supersedes the MOTION 1 dial of ADR-0038.
- **Project images.** A project may show a screenshot stored as personal content (ADR-0027) at `src/assets/personal/projects/<repository name>.<ext>`, optimized at build time. Without one, the project is text only.
- **Full width.** Pages span the whole viewport with side margins instead of a centered maximum width. The twelve-column grid stays; long text keeps a readable measure inside its columns.
- **Contact icons.** The email, LinkedIn, and GitHub links are icon links with accessible names. The GitHub mark comes from Simple Icons (CC0); the LinkedIn mark uses its standard "in" glyph because Simple Icons no longer ships it; the envelope is drawn for this site. These are functional icons that identify the destination, not decoration.

## Consequences

- `DESIGN.md` is updated for the bands, the MOTION 2 dial, and the icon exception.
- One small client script for the reveal; it loads from the site's origin, so the CSP does not change.
- End-to-end tests run with reduced motion by default, so audits see every section; the reveal has its own test with motion enabled.
- The email address is no longer visible as text in the contact block; it stays in the link's accessible name and in the CV.
