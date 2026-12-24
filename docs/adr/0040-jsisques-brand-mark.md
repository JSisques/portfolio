---
title: "40. JSisques brand mark"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 40. JSisques brand mark

- Status: Accepted (color superseded by ADR-0042)
- Date: 2026-11-29

## Context

The site had no logo or favicon (`<link rel="icon" href="data:,">`). The owner's handle on social networks is JSisques, which also matches the domain jsisques.net. The owner chose the form of the mark.

## Decision

- **Wordmark:** "JSisques", set as text in Archivo Black (ADR-0038), is the home link in the header. The full name stays as the hero heading.
- **Favicon:** the monogram "JS" in white Archivo Black on a petrol square (`#1f5f74`) with rounded corners, served as `/personal/favicon.svg` and `/personal/apple-touch-icon.png` (180 px).
- The glyphs are converted to outlines, so the favicon does not depend on a font being available.
- The mark is personal content (ADR-0027) and lives in `public/personal/`.

## Consequences

- "JS" also reads as JavaScript; the owner accepted that in exchange for matching the handle.
- Changing the mark means regenerating both files from the same design.
