---
title: Threat model (STRIDE)
owner: Javier Plaza Sisqués
sources:
  - src/contact/**
  - src/server/**
  - src/security/**
  - src/activity/**
  - src/projects/github.ts
  - src/components/**
  - astro.config.mjs
  - wrangler.jsonc
  - Dockerfile
  - renovate.json
  - pnpm-workspace.yaml
  - .github/workflows/**
verified: e14abf5
status: current
---

# Threat model

S spoofing, T tampering, R repudiation, I information disclosure, D denial of service, E elevation of privilege. Gaps are stated as facts. Actions are suggestions, not decisions. No severity is assigned.

```mermaid
flowchart LR
    browser["Visitor browser"] -->|"A"| proxy["TLS proxy (container)"]
    browser -->|"A"| endpoint["Contact endpoint"]
    proxy -->|"E"| endpoint
    endpoint -->|"B"| ext["Turnstile and mail"]
    build["Build"] -->|"C"| gh["GitHub API"]
    repo["Repository and CI"] -->|"D"| prod["Cloudflare and GHCR"]
    repo --> build
    pages["Static pages"] -->|"F"| browser
```

## A. Visitor to contact endpoint

| Threat | Example                             | Mitigation in place                                                                                                 | Gap and suggested action                                                                                             |
| ------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| S      | Cross-site form post                | Astro `checkOrigin` (on in the built manifest) answers 403                                                          | Allows requests without `Origin` and `Sec-Fetch-Site`, so it does not stop scripts.                                  |
| S      | Automated spam                      | Turnstile runs before delivery (`src/contact/handler.ts`)                                                           | No honeypot.                                                                                                         |
| T      | Line breaks injected in the subject | Control characters rejected in the name (`src/contact/validate.ts`); the sender is fixed, the visitor is `Reply-To` | Message text reaches the mailbox as written.                                                                         |
| R      | Denied submission                   | None                                                                                                                | No record besides the delivered email.                                                                               |
| I      | Error detail shown to the visitor   | Answers carry only a status and field names; `no-store`, `nosniff` (`src/contact/handler.ts:json`)                  | On Cloudflare these answers get none of the other security headers.                                                  |
| D      | Large body                          | None in the repository                                                                                              | `request.formData()` runs before the length checks. The Node adapter default is 1 GiB. Suggestion: set a body limit. |
| D      | Request flood                       | None in the repository                                                                                              | No rate limit. Dashboard rules are unknown.                                                                          |

## B. Endpoint to Turnstile and mail

| Threat | Example                        | Mitigation in place                                                                                                | Gap and suggested action                                                                                                      |
| ------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| S      | Token solved for another site  | Secret-keyed siteverify (`src/contact/turnstile.ts`)                                                               | Only `success` is checked, not hostname or action. Suggestion: check both.                                                    |
| T      | SMTP downgrade                 | `SMTP_SECURE=true` gives implicit TLS                                                                              | Otherwise STARTTLS is used only if offered. Suggestion: require TLS.                                                          |
| R      | Lost message                   | Delivery errors are logged and answered 502                                                                        | `MAIL_ADAPTER` unset or unknown answers "sent" and discards the message; one log line remains ([container](../container.md)). |
| I      | Personal data in logs          | The log adapter omits name and message text                                                                        | It writes the sender's email domain, although its comment says lengths only. Errors are logged as `String(error)`.            |
| D      | Slow or unavailable siteverify | Failures are treated as not verified                                                                               | No timeout. An outage answers 403 `spam`, not 502.                                                                            |
| E      | Mail to any recipient          | Recipient comes from configuration; `send_email` needs a verified destination ([contact form](../contact-form.md)) | None found.                                                                                                                   |

Real delivery through Cloudflare and SMTP is still marked as not tested in [contact form](../contact-form.md) and [container](../container.md).

## C. Build to GitHub API

| Threat | Example                      | Mitigation in place                                                                                  | Gap and suggested action                              |
| ------ | ---------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| S, T   | Unexpected response          | Schema validation; only `https` repository URLs (`src/projects/github.ts`, `src/activity/github.ts`) | None found.                                           |
| I      | Private repository published | Private entries are dropped before their names are parsed; calendar fetch errors carry no token      | GraphQL error messages are copied into the build log. |
| D      | API slow or down             | Any API error fails the build ([ADR-0036](../adr/0036-fail-build-on-github-api-failure.md))          | No timeout and no retry.                              |
| E      | Token leak through the image | The token is a BuildKit secret, not a layer (`Dockerfile`)                                           | None found.                                           |

## D. CI/CD and supply chain

| Threat | Example                       | Mitigation in place                                                                                            | Gap and suggested action                                                                                                 |
| ------ | ----------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| S      | Fork PR uses secrets          | `preview.yml` skips forks                                                                                      | None found.                                                                                                              |
| T      | Compromised action or package | Actions pinned to commit SHAs, exact versions, frozen lockfile, `allowBuilds` in `pnpm-workspace.yaml`, CodeQL | Base images are pinned by tag, not digest. The workflows sign and scan no image.                                         |
| T      | Malicious update merged       | Renovate waits 1 day and automerges minor, patch, pin, and digest updates only when CI passes                  | No human review for those. A merge to `main` publishes a container image.                                                |
| R      | Unknown release deployed      | `wrangler deploy --tag`; dispatch accepts published releases only                                              | A pushed `v*` tag deploys without that check; a tag rule limits who pushes ([README](../../README.md#cloudflare-setup)). |
| I      | Production token exposed      | Token only in the deploy step, in the `production` environment; `persist-credentials: false`                   | None found.                                                                                                              |
| D      | Daily deploy fails unnoticed  | Smoke check after deploy                                                                                       | No alerting in the repository.                                                                                           |
| E      | PR code reaches production    | Separate preview Worker and token ([ADR-0021](../adr/0021-preview-deployments-per-pull-request.md))            | The job that holds the preview token runs code and dependencies from the PR branch.                                      |

## E. Container behind a proxy

| Threat | Example                   | Mitigation in place                                                    | Gap and suggested action                                                                                                        |
| ------ | ------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| S      | Forged `CF-Connecting-IP` | None                                                                   | The value is whatever the client or proxy sends, and goes to Turnstile.                                                         |
| T      | Unsafe runtime site key   | Key restricted to letters, digits, `-`, `_` (`src/server/site-key.ts`) | None found.                                                                                                                     |
| I      | Plain HTTP                | HSTS header                                                            | The server speaks HTTP only; TLS depends on the proxy.                                                                          |
| D      | Malformed request path    | Errors inside the Astro handler are caught (`src/server/listener.ts`)  | The path is parsed before that catch, so a path that cannot be parsed stops the process. Suggestion: answer 400 and add a test. |
| E      | Process takeover          | Runs as user `node`; no secrets in the image                           | None found.                                                                                                                     |

## F. Pages in the browser

| Threat | Example                    | Mitigation in place                                                                                                                                             | Gap and suggested action                  |
| ------ | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| T      | Script injection           | Strict CSP with one hashed inline script, escaped templates, `textContent` in `src/activity/client.ts` ([ADR-0033](../adr/0033-security-headers-csp-codeql.md)) | The CSP has no reporting directive.       |
| T      | Third-party script changed | CSP limits sources to Turnstile and the analytics beacon                                                                                                        | Neither script has Subresource Integrity. |
| I      | Referrer or device access  | `Referrer-Policy`, `Permissions-Policy` (`src/security/headers.ts`)                                                                                             | None found.                               |
| S      | Clickjacking               | `frame-ancestors 'none'`                                                                                                                                        | None found.                               |

## Open questions

- Are there Cloudflare rate-limit or WAF rules? (owner: Javier Plaza Sisqués)
- Who is the incident contact, and who is told when a deploy fails? (owner: Javier Plaza Sisqués)
- How and when are secrets rotated? (owner: Javier Plaza Sisqués)
