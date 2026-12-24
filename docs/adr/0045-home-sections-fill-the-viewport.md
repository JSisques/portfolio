---
title: "45. Home sections fill the viewport"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 45. Home sections fill the viewport

- Status: Accepted
- Date: 2026-12-24

## Context

The hero had a fixed minimum height, so its bottom fell below the fold on laptops and the next section showed under it on tall screens. The other sections were as tall as their content (issue #43). Two questions were open: what a short section does with the extra space on a large screen, and whether phones follow the same rule.

## Decision

Extends ADR-0042.

- The hero and every home section are at least as tall as the visible area below the sticky header, measured in `svh`. This holds at every width, phones included. Content that needs more space grows the section.
- The hero's name and photo scale with the height as well as the width, so the hero fits common laptop screens whole. The photo is still never shown larger than its 460 px.
- Short content is centered vertically. The about section also grows its heading and paragraphs with the screen. Centering at the previous size left it looking empty, and splitting the heading from the text left a gap between them.
- A section link places its section exactly below the header.

## Consequences

- The header height is a CSS variable (`--header`) that must match the header's own padding and row height; an end-to-end test compares them.
- On phones the hero is taller than the screen, because the name, the line, the buttons, and the photo stack.
