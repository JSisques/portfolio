---
title: '42. "Marino" visual direction'
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 42. "Marino" visual direction

- Status: Accepted
- Date: 2026-12-24

## Context

The direction of ADR-0038 and ADR-0039 (warm neutrals, a petrol accent, ink and surface bands, a timeline and wide project rows) was not what the owner wanted: the header felt crowded on phones, the language switch did not say what it did, the experience was hard to read, and the blue was wrong. The owner compared proposals in `design/home-redesign/` and approved `09-marino.html`, which is now the source for layout, color values, and Spanish copy.

## Decision

Supersedes ADR-0038, ADR-0039, and the color of ADR-0040.

- **Color: "Marino".** One blue. The values of the design, per theme (`DESIGN.md`). The hero, the contact section, the header, and the footer are dark in both themes; the about section sits on a tinted band.
- **Type.** Archivo, a heavy grotesque, for the name, headings, header, footer, and buttons. **Source Serif 4** for body text, self-hosted per ADR-0034, replaces Source Sans 3 on the site. The CV PDF (ADR-0029) keeps Source Sans 3 so its layout does not change.
- **Header.** A dark sticky bar: wordmark, section links, two language links (ES, EN) with the current one marked, and a sun or moon theme button. On small screens it holds only the wordmark and a menu button. Without JavaScript the links stay visible.
- **Home.** A hero with the stacked name on the navy field and the owner's GitHub profile photo, framed, on the right; the about section; projects in three columns under a color rule; experience as plain rows with years only and one short text; contact with the email as a large link, GitHub and LinkedIn icon links, and underlined fields.
- **Footer.** One dark bar: copyright, source code, decision records.
- **Copy.** First person, short and plain. Decision links read as sentences, without ADR numbers. The site has its own short texts in the content files; the longer ones stay for the CV.
- **Articles are postponed.** No section, link, or page.
- **Brand mark.** The favicon and touch icon of ADR-0040 sit on the navy (`#17385f`). The wordmark does not change.

Carried over unchanged: MOTION 2 with reduced-motion support, project screenshots, full width, ENERGY 3 / RHYTHM 3, and the owner's real portrait as the only image of a person.

## Consequences

- `DESIGN.md` is rewritten to match.
- Every pairing must meet WCAG AA in both themes; a test checks the token values against the design.
- Two fonts are built: Source Serif 4 for the site and Source Sans 3 for the CV.
- The margin notes motif becomes a decision link under each project on the home page; detail pages keep the notes beside the text.
