# Design direction

Visual direction for jsisques.net. Defined by the site owner through a Socratic process. Every decision has a written reason. UI work reads this file first and then applies the anti-ai-slop filter during the work (not as an after-the-fact audit).

## Design read

> A professional showcase portfolio for recruiters and technical profiles: one navy blue, large grotesque headings, serif text, and plain rows (ADR-0042). The approved design is `design/home-redesign/09-marino.html`.
>
> Dial: ENERGY 3 / RHYTHM 3 / MOTION 2

| Dial   | Value     | Reason                                                                                                                                                                                                              |
| ------ | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ENERGY | 3, bold   | A poster-scale name on a solid navy field leads; calm areas set off a few very large elements.                                                                                                                      |
| RHYTHM | 3, varied | Each section takes the shape its content needs: a hero field, two paragraphs, three columns, rows, a contact field.                                                                                                 |
| MOTION | 2, subtle | Sections fade and rise once as they enter the viewport. Section links scroll smoothly to their section. Nothing in view on load is hidden, and `prefers-reduced-motion` turns transitions and smooth scrolling off. |

## Personality

**Professional, serious, trustworthy, and approachable.**

The first three are the foundation. "Approachable" is the differentiator that keeps the site from reading as a generic corporate page.

## Color

"Marino": **one blue only.** Both themes ship (ADR-0028).

| Token        | Light     | Dark      | Use                                              |
| ------------ | --------- | --------- | ------------------------------------------------ |
| `background` | `#f3f5f7` | `#11181f` | Page                                             |
| `ink`        | `#111c26` | `#e9eef3` | Text and headings                                |
| `mute`       | `#4c5a67` | `#a3afba` | Secondary facts                                  |
| `line`       | `#c0cad3` | `#35414d` | Rules between rows                               |
| `accent`     | `#17385f` | `#9cc3ec` | Decision links, the rule above each project      |
| `band`       | `#dce4ec` | `#1b2530` | The about section                                |
| `chrome`     | `#0b1622` | `#080c11` | Header, menu panel, footer                       |
| `focus`      | `#17385f` | `#9cc3ec` | Focus ring; white on the dark areas              |
| `hero`       | `#17385f` | same      | Hero and contact fields                          |
| `on-hero`    | `#ffffff` | same      | Text on the navy fields and the dark bars        |
| `mark`       | `#9cc3ec` | same      | Current language and theme button hover, on dark |

The build calendar sits on the `chrome` band in both themes, with its own tokens: `calendar-ink` `#eef0f2`, `calendar-mute` `#b9bfc6`, `calendar-rule` `#3a4148`, and five levels from `calendar-0` to `calendar-4` (`#1f2d3c`, `#2f4f74`, `#5580ad`, `#9cc3ec`, `#e8f3ff`) for 0, 1-9, 10-29, 30-69, and 70 or more commits.

Rules:

- Every pairing meets WCAG AA in both themes.
- No gradients, glows, or background patterns.

## Typography

| Role                                    | Typeface           | Reason                                                   |
| --------------------------------------- | ------------------ | -------------------------------------------------------- |
| Name, headings, header, footer, buttons | **Archivo**        | A heavy grotesque that carries the name at poster scale. |
| Body                                    | **Source Serif 4** | A readable serif that gives the text its own voice.      |
| CV PDF body                             | **Source Sans 3**  | The printed CV keeps its layout (ADR-0042).              |

- Fonts are self-hosted (ADR-0034).
- Sizes are tokens (ADR-0017).
- No monospace used as decoration. No uppercase labels with wide letter spacing.

## Header and footer

- Dark sticky header: wordmark, section links, ES and EN links with the current one marked, and a sun or moon theme button. No switches.
- On small screens: wordmark and menu button; the panel holds links, language, and theme.
- Footer: one dark bar with copyright, source code, and decision records.

## Brand mark

- Wordmark "JSisques" (the owner's handle) in Archivo as the header home link; favicon "JS" in white on a navy square (ADR-0040, color from ADR-0042).

## Identity motif

**Decision links.** Short sentences next to projects that link to the real decisions behind them (for example, "Why I chose Astro"), without ADR numbers.

- **Reason:** it shows the AI-driven, decision-documented way of working instead of claiming it (`docs/vision.md`).
- On the home page they close each project column and the text of the lead project. On detail pages they sit under the heading of how the project was built, and below the text on small screens.
- Links always point to something real (an ADR, a pull request, a repository). No decorative notes.

## Layout

- Full width: pages span the viewport with side margins, no centered maximum width. Long text keeps a readable measure.
- Projects: a project backed by several repositories leads the section at full width, with its text beside the list of repositories (`design/home-redesign/10-kits.html`, ADR-0044). The other projects are three columns. Below `wide` everything stacks.
- Project pages (ADR-0046, `design/project-pages/01-bandas.html`): the navy field with the title, then one band per section, each with its own shape, and a link to the next project.
- Height (ADR-0045): the hero fills exactly the visible area below the sticky header, and every home section is at least that tall, at every width. Short content is centered in it; longer content grows and scrolls. The name and the photo scale with the height as well as the width.
- The about section fills its screen with type: its heading and paragraphs grow with the screen.

## Mobile

Mobile is designed from the start, not adapted at the end:

- No horizontal overflow at any breakpoint, down to 320 px.
- Tap targets of at least 44 px. The days of the build calendar are the exception: a year in one grid makes them small. The grid scrolls inside its own container rather than shrinking below 72rem, and arrow keys move between days. They pass the axe target-size check; 24 px spacing (WCAG 2.5.8) holds only where the grid is about 1270 px or wider.
- The two hero buttons stay on one row.

## Shape and elevation

- Small radius on buttons and images only.
- The menu panel is the only element with a shadow. Surfaces separate through color and rules.

## Imagery

- The hero shows the owner's real portrait, his GitHub profile photo (`src/assets/personal/portrait.jpg`), framed as it is. GitHub serves it at 460 px at most, so it is never shown larger. No generated avatars.
- A project page may show a large screenshot; without one, it is text only. The home shows none (ADR-0046).
- No generic illustrations, stock images, or decorative icons. Functional brand icons that identify a destination (GitHub, LinkedIn) are allowed.
