# Design direction

Visual direction for jsisques.net. Defined by the site owner through a Socratic process. Every decision has a written reason. UI work reads this file first and then applies the anti-ai-slop filter during the work (not as an after-the-fact audit).

## Design read

> A professional showcase portfolio for recruiters and technical profiles, in a bold, warm, portrait-led visual language (ADR-0038).
>
> Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

| Dial   | Value     | Reason                                                                                                                                                                        |
| ------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENERGY | 3, bold   | The owner's references (ADR-0038) lead with a large portrait and poster-scale type. Calm areas set off a few very large elements.                                             |
| RHYTHM | 3, varied | Each section takes the shape its content needs: a lead statement, a timeline, large project rows, a full-bleed contact block.                                                 |
| MOTION | 2, subtle | Sections fade and rise once as they enter the viewport; project rows shift on hover (ADR-0039). Nothing in view on load is hidden, and `prefers-reduced-motion` turns it off. |

## Personality

**Professional, serious, trustworthy, and approachable.**

The first three are the foundation. "Approachable" is the differentiator that keeps the site from reading as a generic corporate page.

## Color

Palette: **warm neutrals as the base, petrol blue as the single accent.** Both themes ship (ADR-0028).

| Role       | Light                    | Dark                      | Reason                                                                                                                                   |
| ---------- | ------------------------ | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Background | `#f7f4ef` warm off-white | `#171513` warm near-black | Warm neutrals keep the petrol accent from feeling corporate.                                                                             |
| Surface    | `#ece6dc`                | `#24211d`                 | Secondary surfaces (for example, project entries) separate from the background without shadows.                                          |
| Body text  | `#2b2824`                | `#d9d3c9`                 | Warm, high-contrast text for long reading.                                                                                               |
| Headings   | `#1f1d1a`                | `#f2ede5`                 | Strongest contrast for the hierarchy.                                                                                                    |
| Accent     | `#1f5f74` petrol blue    | `#6bb3c8` light petrol    | Chosen by the owner because it feels like his own color. Petrol sits between blue and green: serious without the generic corporate blue. |
| On accent  | `#ffffff`                | `#0a1519`                 | Text on accent-filled elements.                                                                                                          |

Rules:

- Values are starting points. Each pairing is tuned to meet WCAG AA contrast in both themes before shipping.
- **The accent is used at key moments only:** links, the contact action, focus indicators, the identity motif, and one full-bleed color block (the contact section). It is not spread over headings, icons, or other backgrounds.
- **Color bands (ADR-0039):** sections alternate full-bleed backgrounds so the page has a light and dark rhythm: experience on an ink band, projects on the surface, contact on the accent. A band redefines the color tokens, so contrast holds inside it.
- No gradients, glows, or background patterns.

## Typography

| Role        | Typeface          | Reason                                                                                                                                         |
| ----------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Headings    | **Archivo**       | A grotesque with weight up to black: carries the name at poster scale, as in the owner's references, and is not an AI-default sans (ADR-0038). |
| Body and UI | **Source Sans 3** | Maximum readability for long text; a quiet base that lets the display type carry the energy.                                                   |

- Fonts are self-hosted (ADR-0034).
- A type scale with a clear weight hierarchy, defined as tokens (ADR-0017).
- No monospace used as decoration. No uppercase labels with wide letter spacing.

## Brand mark

- Wordmark "JSisques" (the owner's handle) in Archivo Black as the header home link; favicon "JS" in white on a petrol square (ADR-0040).

## Identity motif

**Margin notes.** Small editorial annotations next to projects and experience that link to the real decisions behind them (for example, "Why Astro: ADR-0004").

- **Reason:** it shows the AI-driven, decision-documented way of working instead of claiming it (`docs/vision.md`). It is specific to this owner and would not survive a logo swap.
- **Desktop:** notes sit in the margin, next to the text they annotate.
- **Mobile:** there is no margin. Notes are integrated inline in the text flow without breaking reading.
- Notes always link to something real (an ADR, a pull request, a repository). No decorative notes.

## Layout

- Full width: pages span the viewport with side margins, no centered maximum width (ADR-0039). Long text keeps a readable measure inside its grid columns.

## Mobile

Mobile is designed from the start, not adapted at the end:

- No horizontal overflow at any breakpoint.
- Tap targets of at least 44 px.
- Comfortable navigation with one hand.
- The margin notes motif adapts inline (see above).

## Shape and elevation

- A small radius scale with a rule for each size. Not every element is rounded the same.
- Shadows only as elevation markers, never by default. Surfaces separate through color, not shadow.

## Imagery

- A real cut-out portrait of the owner is the center of the hero. Until it exists, the hero shows a slot labeled `[FOTO]`. No generated avatars or placeholders presented as final.
- Projects may show a large screenshot provided by the owner; without one, the project is text only.
- No generic illustrations, stock images, or decorative icons. Functional brand icons that identify a destination (the contact links) are allowed (ADR-0039).
