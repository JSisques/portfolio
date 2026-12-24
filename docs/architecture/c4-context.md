---
title: System context (C4 level 1)
owner: Javier Plaza Sisqués
sources:
  - astro.config.mjs
  - wrangler.jsonc
  - Dockerfile
  - .github/workflows/deploy.yml
  - .github/workflows/container.yml
  - src/build/target.ts
  - src/contact/**
  - src/projects/github.ts
  - src/activity/github.ts
  - src/components/WebAnalytics.astro
verified: e14abf5
status: current
---

# System context

jsisques.net is the bilingual (Spanish and English) personal website and portfolio of Javier Plaza Sisqués. Pages are prerendered. The only on-demand route is `POST /api/contact`. There is no database, session, account, or public API.

```mermaid
flowchart LR
    visitor(["Visitor"])
    owner(["Owner"])
    site["jsisques.net"]
    gh["GitHub REST and GraphQL APIs"]
    ts["Cloudflare Turnstile"]
    mail["Cloudflare Email or SMTP server"]
    wa["Cloudflare Web Analytics"]
    ghcr["GHCR"]
    visitor -->|"reads pages, sends a message"| site
    visitor -->|"runs the widget"| ts
    visitor -->|"page view beacon"| wa
    site -->|"reads project and commit data at build time"| gh
    site -->|"verifies the token"| ts
    site -->|"sends the message"| mail
    mail -->|"email"| owner
    owner -->|"content, releases"| site
    site -->|"publishes the container image"| ghcr
```

| Actor or system      | Role                                     | Integration                                                |
| -------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| Visitor              | Reads the site, may use the contact form | HTTPS, browser                                             |
| Owner                | Maintains content, receives messages     | Git, releases, email                                       |
| GitHub REST          | Featured repository facts                | Build time, `src/projects/github.ts`                       |
| GitHub GraphQL       | Public commits of the build calendar     | Build time, `src/activity/github.ts`                       |
| Cloudflare Turnstile | Spam check                               | Browser widget and siteverify, `src/contact/turnstile.ts`  |
| Cloudflare Email     | Delivery from the Worker                 | `send_email` binding, `src/contact/adapters/cloudflare.ts` |
| SMTP server          | Delivery from the container              | `src/contact/adapters/smtp.ts`                             |
| Web Analytics        | Visit measurement, production only       | Beacon, `src/components/WebAnalytics.astro`                |
| GHCR                 | Registry of the container image          | `.github/workflows/container.yml`                          |

Features: [contact](../features/contact/README.md), [projects](../features/projects/README.md), [build calendar](../features/build-calendar/README.md), [site content](../features/site-content/README.md).

## Deployables

One Astro app has two build targets, selected by `BUILD_TARGET` (`src/build/target.ts`). The Cloudflare Worker with static assets is the production build ([ADR-0035](../adr/0035-cloudflare-workers-static-assets.md)). The Node container image is the portable alternative ([ADR-0013](../adr/0013-portable-container-image-ghcr.md)). Each target has its own contact route. See [deployment](deployment.md).

```mermaid
flowchart TB
    src["Astro source"]
    src -->|"default build"| worker["Worker: static assets and contact route"]
    src -->|"BUILD_TARGET=node"| container["Container: Node server and contact route"]
    worker --> email["send_email binding"]
    container --> smtp["SMTP server"]
```
