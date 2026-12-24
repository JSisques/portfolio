---
title: "Projects: data model"
owner: Javier Plaza Sisqués
sources:
  - src/content/schemas.ts
  - src/projects/types.ts
  - src/projects/featured.ts
  - src/projects/build.ts
  - src/projects/github.ts
verified: e14abf5
status: current
---

# Data model

There is no database. These shapes exist during the build only.

```mermaid
erDiagram
    ProjectGroup |o--o| ProjectNarrative : "named by group"
    ProjectGroup ||--|{ RepositoryData : lists
    ProjectNarrative ||--o{ Project : "one per locale"
    RepositoryData ||--o{ Project : "facts of"
    ProjectNarrative {
        string locale
        string repository "or group"
        string title
        string summary
        string story
        list notes
        map descriptions "groups only"
    }
    ProjectGroup {
        string slug
        list repositories
    }
    RepositoryData {
        string fullName
        string language "nullable"
        int stars
        string updatedAt
        string url
        string homepage "nullable"
    }
    Project {
        string slug
        string repository "single only"
        object github
        list repositories "groups only"
    }
```

## Data dictionary

`ProjectNarrative` is the front matter of `src/content/projects/<locale>/<slug>.md`, validated by `src/content/schemas.ts:projectSchema`. The Markdown body is the detail page text.

| Field                       | Type                    | Valid values                                | Meaning                                                                                               |
| --------------------------- | ----------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `locale`                    | enum                    | `es`, `en`                                  | Language of the entry                                                                                 |
| `repository`                | string                  | `owner/name`                                | Single-repository project                                                                             |
| `group`                     | string                  | lowercase letters, digits, `-`              | Group slug, instead of `repository`. Not called `slug`, which the content loader uses as the entry id |
| `descriptions`              | map                     | non-empty lines, keyed by `owner/name`      | One line per repository of a group                                                                    |
| `title`, `summary`, `story` | string                  | non-empty                                   | Name, detail page sentence, home text                                                                 |
| `notes`                     | list of `{label, href}` | non-empty label, `https` URL; default empty | Decision links                                                                                        |

`ProjectGroup` (`src/projects/featured.ts`) has a `slug` and its `repositories`, in order. The featured list mixes groups and `owner/name` strings.

`RepositoryData` (`src/projects/types.ts`), written by `src/projects/github.ts:fetchRepository`:

| Field       | From GitHub        | Valid values                                                              |
| ----------- | ------------------ | ------------------------------------------------------------------------- |
| `fullName`  | `full_name`        | string                                                                    |
| `language`  | `language`         | string or `null`                                                          |
| `stars`     | `stargazers_count` | integer, 0 or more                                                        |
| `updatedAt` | `pushed_at`        | ISO 8601 timestamp (last push)                                            |
| `url`       | `html_url`         | `https` URL                                                               |
| `homepage`  | `homepage`         | `null` unless it is an `http` or `https` URL (fixtures accept any string) |

`Project` (`src/projects/types.ts`), written by `src/projects/build.ts:buildProjects`:

| Field                                | Meaning                                            |
| ------------------------------------ | -------------------------------------------------- |
| `slug`                               | Repository name, or the group slug                 |
| `repository`                         | `owner/name`, absent for a group                   |
| `title`, `summary`, `story`, `notes` | Copied from the narrative                          |
| `github`                             | All `RepositoryData`, or the group facts           |
| `repositories`                       | Group only: `{description, github}` per repository |

## Group facts rule

A group states only what holds for all its repositories ([ADR-0044](../../adr/0044-projects-with-several-repositories.md)):

- `language`: the shared one, otherwise `null`.
- `updatedAt`: the latest one.
- No `stars`, `url`, or `homepage`.

## Retention

Nothing is kept outside the build output. The values stay as published until the next deploy.
