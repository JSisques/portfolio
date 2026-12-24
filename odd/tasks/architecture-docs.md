# Architecture documentation (ADR-0048)

Objective: document the system in `docs/`, every statement grounded in code, with metadata that shows when a document is stale.
Branch: `docs/architecture-docs`, based on `main` e14abf5. Delivery: one pull request, opened by the owner's decision.

## Specs

- **S1** Request: "init" (command of the `architecture-docs` skill: "Map the repository and create the structure, the index and every document it can ground in code").
- **S2** Scope, owner's choice: "Full plan (Recommended)": `docs/README.md`, `docs/glossary.md`, `docs/architecture/{c4-context,deployment,nfr}.md`, `docs/security/{data-classification,threat-model}.md`, `docs/operations/{config,errors,deploy-and-rollback}.md`, `docs/features/contact/{README,flows}.md`, `docs/features/{projects,build-calendar}/{README,data,flows}.md`, `docs/features/site-content/README.md`. Not created: `auth.md`, `states.md`, `api/`, `local-setup.md`, runbooks, `c4-containers.md`.
- **S3** Existing documents stay in place and get front matter; new documents link to them instead of repeating them.
- **S4** Threat model, owner's choice: "Publish gaps openly (Recommended)".
- **S5** Existing ADRs, owner's choice: "Add front matter only": "Metadata at the top, decision text unchanged."
- **S6** New ADR, owner's choice: "Yes, as Accepted (Recommended)": "Records the docs structure and the staleness metadata, and adds the rule to AGENTS.md."
- **S7** Skill rules: "Ground every statement"; "Never invent numbers or policy" (unknown values are `TBD (owner: Javier Plaza Sisqués)` plus an entry under **Open questions**); "Mark inference" with `> Inferred: …`; "One fact, one place"; "Diagrams are Mermaid" (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `erDiagram`, `classDiagram` only, under about 25 nodes, one idea each, no emoji).
- **S8** Findings are recorded, not fixed: no source, workflow, or configuration change.

### Writing conventions

- Front matter: `title`, `owner: Javier Plaza Sisqués`, `sources` (a list of the narrowest repository paths or globs that make the document stale; no `docs/`, no `AGENTS.md`), `verified: e14abf5`, `status: current`. Quote a title that contains a colon.
- Cite code as `path` or `path:symbol`, never line numbers: they go stale.
- Plain, short English sentences. No filler, no marketing. An ADR is cited as a relative link the first time.
- Prettier formats Markdown: run `pnpm exec prettier --write` on the files you create.

### Facts checked by the parent, for every document

- One Astro app, two build targets: a Cloudflare Worker with static assets (production) and a Node container image. No database, sessions, accounts, or public API. `POST /api/contact` is the only on-demand route.
- Astro's `checkOrigin` is on in the built manifest: a cross-site form post gets a plain-text 403 before the handler. It allows a request without `Origin` and `Sec-Fetch-Site`, so it does not stop scripts.
- The repository sets no body limit. The Node adapter's own default is 1 GiB (`node_modules/@astrojs/node/dist/index.js`, `bodySizeLimit`). `request.formData()` runs before the field length checks.
- There is no rate limit and no honeypot in the repository. Rules in the Cloudflare dashboard are unknown.
- Turnstile verification checks only `success`, not the hostname or the action. It has no timeout. A siteverify outage gives a 403 (`spam`), not a 502.
- With `MAIL_ADAPTER` unset or unknown, the visitor sees "sent" and the message is discarded; only one log line remains. `docs/container.md` documents it.
- The log adapter writes field lengths and the domain of the sender's address, although its comment says "lengths only". Errors are logged as `String(error)`, so a provider error could contain an address (inference).
- The privacy notice says messages are "not stored anywhere"; the owner's mailbox keeps the email. Retention is unknown.
- In the container, `CF-Connecting-IP` is whatever the client or the proxy sends.
- The GitHub loaders have no timeout and no retry. The daily deploy has no alerting configured in the repository. No `observability` block in `wrangler.jsonc`.
- Every push to `main` publishes a container image that `container.yml` does not test; the `Container` job in `ci.yml` tests it on the pull request.
- Real email delivery (Cloudflare and SMTP) is still marked as not tested in `docs/contact-form.md` and `docs/container.md`.
- Unknown, only the owner can answer: SLOs; who is told when a deploy fails; incident contact; retention of emails and logs; GDPR controller, legal basis, and data subject requests; Cloudflare rate-limit or WAF rules; secret rotation; recovery of dashboard settings; where the container runs, if anywhere; whether production is live.

## Tasks

| ID  | Specs      | Title                                                                                     | Route              | Status | Commit  |
| --- | ---------- | ----------------------------------------------------------------------------------------- | ------------------ | ------ | ------- |
| T1  | S3, S5, S6 | ADR-0048, `AGENTS.md` rule, front matter on the ADRs and the existing documents           | inline             | done   | 69ca660 |
| T2  | S2, S4, S7 | `docs/architecture/`, `docs/security/`, `docs/operations/`                                | delegated (writer) | done   | see L2  |
| T3  | S2, S7     | `docs/features/`                                                                          | delegated (writer) | done   | see L2  |
| T4  | S1, S2, S7 | `docs/glossary.md`, `docs/README.md`, link from `README.md`, `docs-check`, final readback | inline             | done   | see L2  |

Risk: none (documentation only).

## Log

- **L1** Owner: "init" (with the `architecture-docs` skill). The plan was presented and the owner chose: "Full plan (Recommended)", "Publish gaps openly (Recommended)", "Add front matter only", "Yes, as Accepted (Recommended)".
- **L2** T2 to T4 are the commits after `69ca660`, one per area: features, then architecture, security and operations, then glossary and index. The parent read every document against the code. All 16 Mermaid diagrams parse with `mermaid.parse`; `docs-check` reports no finding.
- **L3** Finding outside the plan: the container's request listener parses the path outside its error handling, so a path that cannot be parsed stops the process. The parent reproduced it against `src/server/listener.ts`. Not fixed (S8); the owner decides.
