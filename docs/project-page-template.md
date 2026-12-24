---
title: "Project page template"
owner: Javier Plaza Sisqués
sources:
  - src/content/schemas.ts
  - src/projects/sections.ts
  - src/projects/detail.ts
verified: e14abf5
status: current
---

# Project page template

Every featured project has a detail page (ADR-0041). Its text lives in `src/content/projects/<locale>/<slug>.md`, one file per locale, where `<slug>` is the repository name, or the slug of a project with several repositories (ADR-0044).

## Frontmatter

The fields of the home column:

```yaml
locale: es # or en
repository: "JSisques/<slug>"
title: "Display name"
summary: "One sentence: what it is. Shown on the detail page."
story: "One or two short sentences for the home column."
notes: # optional decision links, absolute https links only; the home column shows the first
  - label: "Why I chose X" # a sentence, without ADR numbers (ADR-0042)
    href: "https://github.com/JSisques/<slug>/blob/main/docs/adr/0001-x.md"
```

A project with several repositories replaces `repository` with its slug and one line per repository:

```yaml
group: "<slug>"
descriptions:
  "JSisques/<repository>": "One line, shown next to the repository."
```

## Body

Use these second-level headings, in this order. Spanish files use the Spanish headings. Each one has its own layout (ADR-0046), so a body without exactly five fails the build.

| English               | Spanish                | Content                                                               |
| --------------------- | ---------------------- | --------------------------------------------------------------------- |
| `## The problem`      | `## El problema`       | What was missing or painful, and for whom.                            |
| `## What it does`     | `## Qué hace`          | The behavior, in concrete terms. A short list is fine.                |
| `## How it was built` | `## Cómo se construyó` | Stack, architecture, workflow, agents and harnesses, tests, delivery. |
| `## Decisions`        | `## Decisiones`        | The decisions that shaped it, each with a link to its ADR or PR.      |
| `## Status`           | `## Estado`            | Where it is today and what comes next.                                |

In the lists of "What it does" and "Decisions", the bold start of an item becomes its heading. A link in parentheses at the end of a decision becomes "Read the decision":

```markdown
- **Pull, never push.** Nothing enters from the internet ([ADR-0004](https://github.com/...)).
```

Rules:

- Only facts that can be checked in the repository or that the owner provided. Anything else is `[REAL DATA]`.
- No invented metrics, users, or results.
- No code blocks with syntax highlighting are rendered (ADR-0041); prefer prose and lists.
- Both locales say the same thing.
