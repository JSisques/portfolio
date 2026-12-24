---
title: Deployment
owner: Javier Plaza Sisqués
sources:
  - .github/workflows/**
  - wrangler.jsonc
  - Dockerfile
  - release-please-config.json
verified: e14abf5
status: current
---

# Deployment

| Environment | URL                               | Where it runs                 | Trigger                                                           | Mail                     |
| ----------- | --------------------------------- | ----------------------------- | ----------------------------------------------------------------- | ------------------------ |
| Local       | `localhost`                       | Developer machine             | `pnpm dev`, `pnpm preview`                                        | Not delivered by default |
| Preview     | In the PR comment                 | Worker `jsisques-net-preview` | Pull request to `main` (`preview.yml`)                            | Log only                 |
| Production  | `https://jsisques.net`            | Worker `jsisques-net`         | `v*` tag, daily 06:00 UTC, manual dispatch (`deploy.yml`)         | Sends                    |
| Container   | TBD (owner: Javier Plaza Sisqués) | Wherever the image is run     | Image published on push to `main` and `v*` tags (`container.yml`) | Runtime configuration    |

## From pull request to production

```mermaid
flowchart TB
    pr["Pull request"] --> checks["ci.yml and codeql.yml"]
    pr --> preview["preview.yml: Worker Preview"]
    checks --> merge["Squash merge to main"]
    merge --> rp["release-please.yml: release PR"]
    merge --> sha["container.yml: sha image"]
    rp -->|"release PR merged"| tag["v* tag and release"]
    tag --> deploy["deploy.yml: production"]
    tag --> ver["container.yml: version image"]
    cron["Daily schedule or dispatch"] --> deploy
```

| Step          | Workflow                               | What happens                                                                               |
| ------------- | -------------------------------------- | ------------------------------------------------------------------------------------------ |
| Checks        | `.github/workflows/ci.yml`             | Title, format, lint, types, tests, end-to-end, Lighthouse, build, container.               |
| Code scanning | `.github/workflows/codeql.yml`         | CodeQL on pull requests, pushes to `main`, and weekly.                                     |
| Preview       | `.github/workflows/preview.yml`        | Deploys `pr-<number>`, deletes it when the PR closes. Fork PRs are skipped.                |
| Release       | `.github/workflows/release-please.yml` | Maintains the release PR on `main` ([ADR-0011](../adr/0011-release-please-versioning.md)). |
| Production    | `.github/workflows/deploy.yml`         | Builds the release tag, `wrangler deploy`, smoke check.                                    |
| Image         | `.github/workflows/container.yml`      | Publishes to `ghcr.io`. It does not test the image; `ci.yml` does on the PR.               |

The daily run rebuilds the latest release so GitHub data stays fresh ([ADR-0005](../adr/0005-github-data-fetched-at-build-time.md)). The container image keeps the data of its build.

## GitHub environments

| Environment  | Used by       | Holds                                            |
| ------------ | ------------- | ------------------------------------------------ |
| `production` | `deploy.yml`  | Production Cloudflare token and build variables. |
| `preview`    | `preview.yml` | Token for the preview Worker.                    |

Branch and tag rules, token scopes, and dashboard steps are in the [README](../../README.md#cloudflare-setup). Steps to release, verify, and undo are in [deploy and rollback](../operations/deploy-and-rollback.md).

## Open questions

- Is production live? The release manifest is empty at `e14abf5`. (owner: Javier Plaza Sisqués)
- Where does the container run, if anywhere? (owner: Javier Plaza Sisqués)
- Are the environment rules and required checks set in GitHub as the README describes? They are not in the repository. (owner: Javier Plaza Sisqués)
