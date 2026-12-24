# Design system

Captured from `src/styles/global.css` and `DESIGN.md`. Those files are the source of truth; sync this one after changing them.

## Colors, light theme

| Token | Value |
| --- | --- |
| `--light-background` | `#f3f5f7` |
| `--light-ink` | `#111c26` |
| `--light-mute` | `#4c5a67` |
| `--light-line` | `#c0cad3` |
| `--light-chrome` | `#0b1622` |
| `--light-accent` | `#17385f` |
| `--light-band` | `#dce4ec` |
| `--light-focus` | `#17385f` |

## Colors, dark theme

| Token | Value |
| --- | --- |
| `--dark-background` | `#11181f` |
| `--dark-ink` | `#e9eef3` |
| `--dark-mute` | `#a3afba` |
| `--dark-line` | `#35414d` |
| `--dark-chrome` | `#080c11` |
| `--dark-accent` | `#9cc3ec` |
| `--dark-band` | `#1b2530` |
| `--dark-focus` | `#9cc3ec` |

## Colors, both themes

| Token | Value |
| --- | --- |
| `--hero` | `#17385f` |
| `--on-hero` | `#ffffff` |
| `--mark` | `#9cc3ec` |
| `--chrome-mute` | `#c3c8ce` |
| `--calendar-ink` | `#eef0f2` |
| `--calendar-mute` | `#b9bfc6` |
| `--calendar-rule` | `#3a4148` |
| `--calendar-0` | `#1f2d3c` |
| `--calendar-1` | `#2f4f74` |
| `--calendar-2` | `#5580ad` |
| `--calendar-3` | `#9cc3ec` |
| `--calendar-4` | `#e8f3ff` |

## Typography

Archivo for headings, header, footer, and buttons. Source Serif 4 for body text. Artboards use system stacks in their place.

| Token | Value |
| --- | --- |
| `--font-display` | `"Archivo Variable", ui-sans-serif, system-ui, sans-serif` |
| `--font-serif` | `"Source Serif 4 Variable", ui-serif, Georgia, serif` |
| `--font-cv` | `"Source Sans 3 Variable", ui-sans-serif, system-ui, sans-serif` |
| `--text-copy` | `1.1875rem` |
| `--text-meta` | `1.0625rem` |
| `--text-wordmark` | `1.375rem` |
| `--text-menu` | `1.75rem` |
| `--text-menu--letter-spacing` | `-0.03em` |
| `--text-display` | `clamp(4rem, min(11.8vw, 18svh), 16rem)` |
| `--text-display--line-height` | `0.86` |
| `--text-display--letter-spacing` | `-0.05em` |
| `--text-display-stack` | `19vw` |
| `--text-display-stack--line-height` | `0.86` |
| `--text-display-stack--letter-spacing` | `-0.05em` |
| `--text-say-stack` | `1.5rem` |
| `--text-say-stack--line-height` | `1.25` |
| `--text-say` | `1.8125rem` |
| `--text-say--line-height` | `1.25` |
| `--text-action` | `clamp(0.875rem, 4.5vw, 1.0625rem)` |
| `--text-section` | `clamp(2.5rem, 5vw, 4.625rem)` |
| `--text-section--line-height` | `1.05` |
| `--text-section--letter-spacing` | `-0.045em` |
| `--text-statement` | `clamp(2.5rem, min(7.4vw, 15svh), 12rem)` |
| `--text-statement--line-height` | `1` |
| `--text-statement--letter-spacing` | `-0.045em` |
| `--text-statement-copy` | `clamp(1.3125rem, min(1.7vw, 3svh), 2.75rem)` |
| `--text-statement-copy--line-height` | `1.45` |
| `--text-lead` | `1.5rem` |
| `--text-lead--line-height` | `1.35` |
| `--text-about` | `1.3125rem` |
| `--text-lead-title` | `clamp(2rem, 3.6vw, 3.375rem)` |
| `--text-lead-title--line-height` | `1.05` |
| `--text-lead-title--letter-spacing` | `-0.04em` |
| `--text-project` | `clamp(1.5625rem, 2.3vw, 2.125rem)` |
| `--text-project--line-height` | `1.05` |
| `--text-project--letter-spacing` | `-0.03em` |
| `--text-mail` | `clamp(1.5625rem, 2.9vw, 2.625rem)` |

## Spacing

| Token | Value |
| --- | --- |
| `--header` | `4rem` |
| `--spacing-column` | `4vw` |
| `--spacing-split` | `7vw` |
| `--spacing-visible` | `calc(100svh - var(--header))` |
| `--spacing-portrait` | `min(28.75rem, 42vw, max(12rem, 62svh))` |
| `--spacing-gutter` | `clamp(1.125rem, 4vw, 4rem)` |
| `--breakpoint-wide` | `56.25rem` |
| `--breakpoint-nav` | `62.5625rem` |

## Radius

| Token | Value |
| --- | --- |
| `--radius-sm` | `controls (buttons, icon links). */
  --radius-sm: 0.375rem` |
| `--radius-md` | `images. */
  --radius-md: 0.5rem` |

## Shadows

Only the menu panel has one.

| Token | Value |
| --- | --- |
| `--shadow-panel` | `0 18px 30px #0005` |

## Motion

- Blocks below the fold fade and rise once: opacity 700ms ease-out, transform 700ms cubic-bezier(0.2, 0.7, 0.2, 1).
- Section links scroll smoothly. `prefers-reduced-motion` turns both off.

## Component rules

- The hero, contact, header, and footer are dark in both themes, with a white focus ring (`DESIGN.md`).
- Primary button: white on navy. Secondary button: white outline. At least 56px tall.
- Projects sit under a 6px accent rule. Lists are plain rows separated by 1px lines.
- No gradients, patterns, pills, or decorative icons. Links are underlined.
