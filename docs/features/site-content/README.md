---
title: "Feature: site content, languages and themes"
owner: Javier Plaza Sisqués
sources:
  - src/content.config.ts
  - src/content/schemas.ts
  - src/content/about/**
  - src/content/experience/**
  - src/i18n/**
  - src/layouts/**
  - src/pages/**
  - public/_redirects
  - src/components/AboutSection.astro
  - src/components/ExperienceSection.astro
  - src/components/Hero.astro
  - src/components/ThemeScript.astro
  - src/components/ThemeToggle.astro
  - src/security/headers.ts
  - src/styles/global.css
verified: e14abf5
status: current
---

# Site content, languages and themes

What a visitor reads: who the owner is and their experience, in Spanish (default) or English, in a light or dark theme.

Visual rules: [DESIGN.md](../../../DESIGN.md). Projects have their [own feature](../projects/README.md).

## Components (C4 level 3)

```mermaid
flowchart TB
    subgraph build["Astro build"]
        files["about and experience YAML"]
        schemas["Zod schemas"]
        ui["ui.ts strings"]
        paths["paths.ts"]
        home["locale home page"]
        layout["BaseLayout"]
    end
    theme["theme script and toggle in the browser"]
    files --> schemas --> home
    ui --> home
    ui --> layout
    paths --> layout
    home --> layout --> theme
```

| Component         | Responsibility                                                    | Code                                                                      |
| ----------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Collections       | Load and validate content                                         | `src/content.config.ts`, `src/content/schemas.ts`                         |
| Home page         | One per locale, hides empty sections and their links              | `src/pages/[lang]/index.astro`                                            |
| Root page         | Redirects `/`                                                     | `src/pages/index.astro`                                                   |
| Layout            | Header, footer, canonical and `hreflang` links, language switcher | `src/layouts/BaseLayout.astro`                                            |
| Locales and paths | Locale list, path localization                                    | `src/i18n/locales.ts`, `src/i18n/paths.ts`                                |
| UI strings        | Interface texts per locale                                        | `src/i18n/ui.ts`                                                          |
| Themes            | Applied before first paint, then toggled                          | `src/security/headers.ts:themeScript`, `src/components/ThemeToggle.astro` |

## Content

One file per entry and locale: `src/content/about/<locale>.yaml` and `src/content/experience/<locale>/<slug>.yaml`. The `locale` field, not the path, selects the language. This is personal content (see `LICENSE`).

| Collection | Field             | Rule                                                     | Shown as                                      |
| ---------- | ----------------- | -------------------------------------------------------- | --------------------------------------------- |
| both       | `locale`          | `es` or `en`                                             | not shown                                     |
| both       | `notes`           | list of `{label, href}` with `https` URLs, default empty | not rendered by these sections                |
| about      | `headline`        | non-empty                                                | line under the name                           |
| about      | `siteText`        | exactly two paragraphs                                   | about section                                 |
| experience | `order`           | integer                                                  | rows, ascending                               |
| experience | `role`, `company` | non-empty                                                | row heading                                   |
| experience | `period`          | non-empty                                                | only its years. An open range ends in "today" |
| experience | `siteText`        | non-empty                                                | row text                                      |

A value that breaks a rule fails the build. A missing translation does not: a missing experience entry is left out, and a locale with no entry at all renders without that section and its link (without about, also without the headline).

## Locales and URLs

| URL                                            | Page               |
| ---------------------------------------------- | ------------------ |
| `/`                                            | Redirect to `/es/` |
| `/es/`, `/en/`                                 | Home               |
| `/es/projects/<slug>/`, `/en/projects/<slug>/` | Project detail     |

- Both locales are prefixed ([ADR-0026](../../adr/0026-url-structure-locale-prefixes.md)).
- Each page has a canonical link and `hreflang` alternates for `es`, `en`, and `x-default` (the Spanish page).
- The language switcher links to the same path in the other locale.
- UI strings are typed per locale (`UiStrings`), so `pnpm check` reports a missing key.

On Cloudflare, `public/_redirects` answers `/` with a 302. `src/pages/index.astro` defines the same redirect for every target.

## Themes

The stored `theme` value in `localStorage` wins. Without a valid one, a light system preference gives light and anything else dark. The toggle stores the choice; if storage throws, the theme still changes but is not kept.

The theme script is the only inline script of the site's own code that the CSP allows, by hash. The analytics snippet is an external script. Without JavaScript the CSS follows the system preference and the toggle is hidden.

## Depends on / used by

- Uses: Astro content collections and i18n routing.
- Used by: every page.

## See also

[Threat model](../../security/threat-model.md) · [Configuration](../../operations/config.md) · ADRs: [0003](../../adr/0003-internationalization-spanish-default.md), [0026](../../adr/0026-url-structure-locale-prefixes.md), [0028](../../adr/0028-light-and-dark-themes.md), [0033](../../adr/0033-security-headers-csp-codeql.md)
