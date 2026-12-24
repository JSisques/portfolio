---
# Source: the READMEs, roadmaps, ADRs, odd/tasks and workflows of the three
# repositories, and the npm registry (2026-12-24).
locale: en
visibility: both
group: "typescript-kits"
descriptions:
  "JSisques/ddd-kit": "The base pieces of DDD, without depending on any framework."
  "JSisques/nestjs-kit": "Brings those pieces to NestJS, for the server."
  "JSisques/react-kit": "Brings those pieces to React, for the interface."
title: "TypeScript kits"
summary: "Three libraries with what every application repeats: ddd-kit, nestjs-kit and react-kit."
story: "Three libraries with what every application repeats, so I do not write it again. All of them follow the same design rules, from the server to the interface."
notes:
  - label: "What goes into a kit and what does not"
    href: "https://github.com/JSisques/ddd-kit/blob/main/docs/decisions/0010-the-kit-defines-how-to-work.md"
  - label: "Why it is one package with subpaths"
    href: "https://github.com/JSisques/nestjs-kit/blob/main/docs/decisions/0003-one-package-with-a-subpath-per-module.md"
---

## The problem

In every application I was writing the same things again: the base pieces of the domain, the errors, the command and query buses, the session, the forms. I did not want to write them again in the next project, or to have each project solve them in a different way.

## What it does

What repeats, on the server and in the interface:

- **Domain and application.** Entities, aggregates, value objects, search criteria, and the command, query and event buses.
- **Server.** Logging, CQRS, HTTP errors, validation and health checks for NestJS.
- **Interface.** HTTP client, queries, session, forms, errors and the state of lists for React.

Each piece goes to a kit according to what it depends on:

- If it works without a framework (a contract, a base class, a pure function), it goes to `ddd-kit`.
- If it needs a NestJS module, decorator or guard, it goes to `nestjs-kit`.
- If it needs a React hook, context or provider, it goes to `react-kit`.
- If it only serves one product, it stays in the application.

`nestjs-kit` and `react-kit` depend on `ddd-kit`, never the other way round.

## How it was built

TypeScript, with pnpm and Vitest. Each kit is a single npm package with a subpath per part, so an application installs only the dependencies of what it imports.

Decisions are recorded as ADRs in each repository, and work is written down first in `odd/tasks/`: what is asked, which tasks it splits into and what happened. In `ddd-kit` part of that work is done by AI agents, and [each task document records it](https://github.com/JSisques/ddd-kit/blob/main/odd/tasks/domain-event-envelope.md).

Continuous integration runs the type check, lint, tests and build. release-please prepares each version, and publishing it triggers a GitHub Actions workflow that ships it to npm.

## Decisions

- **The kit defines how to work, not the infrastructure.** `ddd-kit` ships the contracts, the framework-free logic and in-memory adapters. Real adapters do not go there ([what goes into the kit](https://github.com/JSisques/ddd-kit/blob/main/docs/decisions/0010-the-kit-defines-how-to-work.md)).
- **What NestJS applications share goes into `nestjs-kit`.** So each application does not write the same adapters ([how it connects to NestJS](https://github.com/JSisques/nestjs-kit/blob/main/docs/decisions/0001-the-kit-connects-ddd-kit-to-nestjs.md)).
- **`react-kit` ships no visual components.** Each project has its own design ([how it connects to React](https://github.com/JSisques/react-kit/blob/main/docs/decisions/0001-the-kit-connects-ddd-kit-to-react.md)).
- **One package with subpaths, not a monorepo.** One version and one changelog per kit. In exchange, a breaking change in one part bumps the version of all of them ([the decision](https://github.com/JSisques/nestjs-kit/blob/main/docs/decisions/0003-one-package-with-a-subpath-per-module.md)).
- **Errors follow a standard.** Error responses use Problem Details (RFC 9457), and the client reads the same format the server writes ([the errors](https://github.com/JSisques/ddd-kit/blob/main/docs/decisions/0005-errors-are-rfc-9457-problem-details.md)).

## Status

All three are on `0.x`: any minor release may break the API, and the changelog says so.

Released on npm:

- [`@jsisques/ddd-kit`](https://www.npmjs.com/package/@jsisques/ddd-kit) 0.5.0.
- [`@jsisques/nestjs-kit`](https://www.npmjs.com/package/@jsisques/nestjs-kit) 0.1.0: execution context, logging, CQRS, HTTP errors and health.
- [`@jsisques/react-kit`](https://www.npmjs.com/package/@jsisques/react-kit) 0.1.0: HTTP client, composition, queries, session, errors, forms and lists.

Next, already in the repository but not released: in `nestjs-kit`, the MikroORM and TypeORM adapters, MCP, GraphQL, metrics, messaging and authentication; in `react-kit`, the adapters for axios and Apollo.
