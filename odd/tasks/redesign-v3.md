# Redesign v3: navy home and build calendar

Objective: replace the visual direction of ADR-0038, ADR-0039 and ADR-0040 with the design the owner approved step by step, and add the build calendar (issue #37).
Branch: `feat/redesign-v3`. Design reference: `design/home-redesign/09-marino.html` (open it in a browser; it is the source for layout, color values, and Spanish copy). Test runner: Vitest (`pnpm test`), Playwright (`pnpm test:e2e`).

## Specs

- S1. Color: "Marino". One blue only, with the exact light and dark token values of the reference's `:root` and `[data-theme=dark]` rules. Every pairing meets WCAG AA in both themes.
- S2. Type: a heavy grotesque for the name, headings, header, footer, and buttons (Archivo, already installed); a serif for body text (Source Serif 4, self-hosted per ADR-0034), replacing Source Sans 3.
- S3. Header: dark sticky bar with the JSisques wordmark, section links, language links and theme button. "En ningun caso me gusta el switch ese cutre de selector de idioma que no se sabe ni que hace": no switch. Language is two links, ES and EN, with the current one marked; theme is a sun/moon icon button with an accessible name.
- S4. Small screens: "El header o navbar enn el movil creo que es mejor un menu hamburger se ve muy conglomerado todo". The bar holds only the wordmark and a menu button; the panel holds the links, language, and theme. `aria-expanded` is kept in sync, Escape closes it and returns focus to the button, choosing a link closes it. Without JavaScript the links stay reachable.
- S5. Hero: "me gusta la portada digamos el hero de javier plaza sisques de la 3": the stacked giant name on a solid color field, portrait slot on the right labeled `[FOTO]`. "Los botones del hero (donde la foto) deberían estar alineados ambos uno a la izwquierda y otro a su derecha": both buttons on one row at every width from 320 px.
- S6. About: tinted band, short heading "La IA escribe código, yo diseño el sistema", two paragraphs. "el titulo es muy largo (el de esa sección)" was said of an earlier full-sentence heading.
- S7. Projects: three columns with a color rule on top, no commit charts ("sin el timeline ese raro que pusiste"). Titles keep linking to the detail pages (ADR-0041); each column shows language, update date, and one decision link, as in the approved design; the detail page keeps every fact and link.
- S8. Experience: plain rows with years, company and role, and one short text. "Solo años, sin la carrera". The Gantt is discarded ("creo que es mejor quitarlo"). The CV keeps exact months, its full responsibilities and impact, and education (ADR-0029): its output does not change.
- S9. Contact: "La de contacto la del 1 pero con los iconos de github y linkedin". Email as a large link, GitHub and LinkedIn icon links with accessible names, underlined form fields on the navy field. The form behavior, Turnstile, and both privacy notices are unchanged.
- S10. Footer: "el footer el del 3": one dark bar with copyright, source code link, and ADR link. The analytics privacy notice keeps appearing where the site requires it.
- S11. Copy: the Spanish text of the reference, and an English version with the same meaning and tone (first person, short, plain). No new facts. The hero line is "Convierto ideas en software bien diseñado, más rápido con IA.": it does not define the owner by his job ("soy algo más que mi trabajo"). Decision links read as sentences ("Por qué elegí Astro"), without ADR numbers.
- S12. Project detail pages use the same tokens, header, and footer, and keep working.
- S13. Build calendar (issue #37): GitHub-style grid of the last year, months on top, a less/more legend. Choosing a day shows its date, total, and a list of "Repos públicos y número de commits". Data comes from GitHub at build time (ADR-0005), public repositories only, never private names. Arrow keys move between days. Without JavaScript the grid is still readable. Position: after projects, before experience.
- S14. Articles are postponed: "O bueno no mejor descartamos lo de los articulos de momento". No articles section, link, or page. Issue #38 stays open.
- S15. No horizontal overflow at 320 px; axe passes in both themes; reduced motion is respected; the CSP is unchanged or updated through `src/security/headers.ts`.
- S16. Projects: "mete todos los kits que tenemos de ddd-kit react-kit y nestjs-kit como un solo proyecto". One featured project, "Kits de TypeScript" ("TypeScript kits"), covers `JSisques/ddd-kit`, `JSisques/nestjs-kit` and `JSisques/react-kit`. On the home it is the lead item, full width, above the three existing columns, laid out and worded as in `design/home-redesign/10-kits.html`. It has its own detail page at `/<locale>/projects/typescript-kits/`. The other featured projects stay: jsisques.net, opencode-agent-radar, homelab. The kits also appear in the CV ("Si, metelos en el cv"), first in its project list and with the three repository links; nothing else in the CV changes.

## Tasks

- T1 (S1-S4, S10, S12): superseding ADR-0042, DESIGN.md, `docs/vision.md` where it contradicts, tokens, fonts, header, footer, brand icon color. Route: worker. Commit: f016293.
- T2 (S5-S9, S11, S14, S15): home sections, contents in both languages. Route: worker. Commit: a9ac055.
- T3 (S13, S15): ADR-0043, GitHub activity data and calendar section. Route: worker, after T2. Commit: be8ba00.
- T4 (S16, S15): projects backed by several repositories, kits content in both languages, lead layout, ADR-0044. Route: worker. Commit: fbc1730.

## Log

- L1 (2026-12-24, user): "Ayudame a rediseñar el portfolio y a meter las issues que tenmos pendientes"
- L2 (2026-12-24, user, form 1): "Me gusta de la 1 la parte de que construyo cada día con el grafico ese tipico de github, me gusta la portada digamos el hero de javier plaza sisques de la 3. En ningun caso me gusta el switch ese cutre de selector de idioma que no se sabe ni que hace. Lo de desarrollo sistemas para una plataforma... me gusta el estilo de la 2. lo de proyectos el estilo de la 2 pero sin el timeline ese raro que pusiste. Lo de la experiencia del 2 me gusta la idea del gant pero creo que no se entiende. Lo de articulos me gusta la del 1. La de contacto la del 1 pero con los iconos de github y linkedin. y el footer el del 3". Calendar: "Repos públicos y número de commits". Photo: later.
- L3 (2026-12-24, user, form 2): "No, sigue sin entenderse y como que maqueta mal. creo que es mejor quitarlo" (Gantt). "El tema articulos creo que debería ser una página aparte o mostrar como los 3 ultimos y ya. Los colores no me gustan ese azul meh pero vamos mejor".
- L4 (2026-12-24, user, form 3): "O sea me gustaba el azul pero no ese azul". "Solo años, sin la carrera". "La seccion de articulos va después de experiencia y como mucho se muestran 3 (los 3 últimos). El header o navbar enn el movil creo que es mejor un menu hamburger se ve muy conglomerado todo. O bueno no mejor descartamos lo de los articulos de momento. y tambien hay que revisar los copies, no me convencen".
- L5 (2026-12-24, user, form 4): blue "Marino". "Es como que no tienen coherencia sobre todo el en uno de los aeropuertos mas grandes de esaña, creo que ademas el titulo es muy largo (el de esa sección). Los botones del hero (donde la foto) deberían estar alineados ambos uno a la izwquierda y otro a su derecha."
- L6 (2026-12-24): design in `design/home-redesign/` (01 to 09). Chosen artboard: `09-marino.html`; the others are discarded alternatives. Its copy was rewritten after L5 and confirmed in L9.
- L7 (2026-12-24, user): "para para que todavía no he aceptado ese diseño". Implementation cancelled before any site change.
- L8 (2026-12-24, user): "Lo uncio que cambiaria son los textos Soy ingeniero de software y trabajo en sistemas para aeropuerlos. No me connvence piensa que soy algo más que mi trabajo. y sobre esto creo que tenemos que enfocarlo a lo que pide el mercado ahora, es decir agilizar el desarrollo de software con IA (como hacemos en los proyectos) hacerlos escalables diseñarlos bienn etc etc". Then chose the hero line and the about heading in S6 and S11.
- L9 (2026-12-24, user, form 6): "Apruebo el diseño: impleméntalo", for `09-marino.html` as committed with this entry.
- L10 (2026-12-24): T1 and T2 checked by the parent against the reference at 1440 and 390 px, both themes. Unit 274, e2e 119, check, lint, format, build and Lighthouse pass. Follow-up inside T3: the home columns showed all repository and decision links; the approved design shows one decision link, so S7 is clarified. CV text identical; its accent color becomes the navy.
- L11 (2026-12-24): slices for review: docs and design, T1, T2, T3, one commit each.
- L12 (2026-12-24): T3 checked by the parent. Unit 310, e2e 126, check, lint, format, Lighthouse and both build targets pass. Real build: 4,898 commits, 70 repositories; all 70 URLs answer 200 without signing in and none matches a private repository by full name. Unverified until the pull request runs: whether the Actions GITHUB_TOKEN can read a user's contributions (a failure stops the build, ADR-0043).
- L13 (2026-12-24, user): "Y tambien tenemos que elegir los proyectos, mete todos los kits que tenemos de ddd-kit react-kit y nestjs-kit como un solo proyecto".
- L14 (2026-12-24, user, form 7): other projects "opencode-agent-radar, homelab, jsisques.net (esta web)"; name "Kits de TypeScript"; "Sí, impleméntalo con lo que he elegido aquí" for `10-kits.html`.
- L15 (2026-12-24, user): "Si, metelos en el cv". Sent to the T4 worker while it was running.
- L16 (2026-12-24): T4 checked by the parent against `10-kits.html`. Unit 328, e2e 134, check, lint, format, builds and Lighthouse pass. CV: 2 pages, only the kits entry is new.
