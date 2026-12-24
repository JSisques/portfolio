---
title: "38. Bolder visual direction"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: superseded
---

# 38. Bolder visual direction

- Status: Superseded by ADR-0042
- Date: 2026-11-29

## Context

The first visual direction (`DESIGN.md`: ENERGY 2 / RHYTHM 2 / MOTION 1, Source Serif 4 headings, no imagery besides a photo, the accent only on links) produced a home page the owner found dated, even after a recomposition (PR #35). The owner shared three reference portfolios. They have in common a large portrait as the center of the hero, display type at poster scale in a sans-serif, projects shown with large images, and strong contrast between calm areas and large elements.

## Decision

- Dials move to **ENERGY 3 / RHYTHM 3 / MOTION 1**. Motion stays minimal to protect the performance budget (ADR-0023).
- Headings use **Archivo** (variable weight axis, self-hosted per ADR-0034). Body and UI keep **Source Sans 3**. Source Serif 4 is removed.
- The palette does not change. The petrol accent may also be used as a **color block** (the contact section), not only on links.
- The hero is built around a **real cut-out portrait** of the owner next to the name at poster scale. Until the photo exists, the hero shows an explicitly labeled `[FOTO]` slot, never a generated avatar.
- Projects may show a **large screenshot** provided by the owner. A project without one is shown with text only.
- The margin notes motif stays.
- References are used for direction only. Their signature elements are not copied (antislop R-30).

## Consequences

- `DESIGN.md` is rewritten to match this decision.
- The hero depends on the owner providing a portrait; the labeled slot ships until then.
- One more font family to load; only the weight axis of Archivo is shipped to keep it small.
- The CV PDF (ADR-0029) follows the site fonts, so its headings move to Archivo too.
