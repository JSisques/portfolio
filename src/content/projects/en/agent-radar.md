---
# Source: the owner's LinkedIn post, the repository README and its ADRs (2026-12-10).
locale: en
visibility: both
repository: "JSisques/agent-radar"
title: "opencode-agent-radar"
summary: "OpenCode TUI plugin that shows what every subagent is doing: current tool, elapsed time, context, tokens and cost."
story: "I work with an orchestrator agent that delegates to subagents, and when I launched several at once I only knew they were working. I built it to see one line per subagent in the sidebar and a panel with the details of the session, and to learn how OpenCode works inside. It is open source and published on npm."
notes:
  - label: "One row per launch: ADR-0002"
    href: "https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0002-one-row-per-launch.md"
  - label: "Aggregation rules: ADR-0003"
    href: "https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0003-aggregation-rules.md"
---

## The problem

I work with an orchestrator agent that delegates to subagents. When it launches three in parallel, the OpenCode TUI tells you they were launched, but not what each one is doing right now, how long it has been running, how many tokens it has used, how full its context is, or what it costs.

The usage plugins that already existed reported totals for the whole session, and a subagent's numbers only when you opened its view. I wanted to see them all at once, side by side.

## What it does

- **One row per subagent launch**: two `explore` runs are two rows, so you can compare them.
- **Live sidebar**: lists only the subagents that are running, with their current tool and elapsed time.
- **Footer summary**: how many subagents are running, at any depth, even with the sidebar closed.
- **Detail on demand**: `/agent-radar` opens a panel with the session summary, the subagents in progress, and the history of finished ones, with model, context, tokens and cost.

## How it was built

It is a Turborepo and pnpm monorepo in strict TypeScript, with a ports and adapters architecture: the aggregation rules know nothing about OpenCode or the terminal. An adapter turns OpenCode sessions into snapshots, the core builds the subagent tree and applies the rules, and the interface only renders the result.

Every rule is specified before it is implemented and pinned by unit tests in the core: one row per launch, in progress versus history, nesting, subtree cost and tokens, and the session summary. The plugin is bundled with esbuild and Babel for the OpenTUI renderer.

It is published to npm automatically: release-please creates the release and the publish workflow uploads it with trusted publishing (OIDC) and provenance, with no stored tokens.

[REAL DATA]: which agents or harnesses you used to build it, and how.

## Decisions

The decisions are recorded as ADRs in the project's documentation site:

- **One row per launch**, not per agent type ([ADR-0002](https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0002-one-row-per-launch.md)).
- **Explicit aggregation rules** for cost, tokens and time ([ADR-0003](https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0003-aggregation-rules.md)).
- **The sidebar for what is live, the detail panel for history** ([ADR-0004](https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0004-sidebar-live-detail-history.md)).
- **The core is bundled into the plugin** and never published on its own ([ADR-0005](https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0005-bundle-core-into-plugin.md)).

## Status

Version 0.1.0, published on npm as `opencode-agent-radar` and used in OpenCode 2.4.1. Next on the roadmap: highlighting subagents that are waiting for a permission or a form.
