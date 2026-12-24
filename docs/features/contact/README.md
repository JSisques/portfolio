---
title: "Feature: contact form"
owner: Javier Plaza Sisqués
sources:
  - src/contact/**
  - src/build/target.ts
  - src/components/ContactSection.astro
  - src/components/contact-form.ts
  - src/server/**
  - wrangler.jsonc
verified: e14abf5
status: current
---

# Contact form

A visitor sends the owner a message from the contact section of the home page. The message is delivered by email; the code stores nothing.

- Send a message and see the result in the same page.
- Reject invalid input and submissions that fail Turnstile.
- Try the whole flow without sending mail (previews, `log` adapter).

Setup, secrets, delivery test, and troubleshooting: [contact-form.md](../../contact-form.md). Container SMTP: [container.md](../../container.md).

## Components (C4 level 3)

```mermaid
flowchart TB
    browser["contact-form.ts in the browser"]
    subgraph app["Astro app: /api/contact"]
        cfroute["routes/cloudflare.ts"]
        noderoute["routes/node.ts"]
        endpoint["createContactEndpoint"]
        handler["handleContact"]
        port["MailPort"]
        cf["cloudflare adapter"]
        log["log adapter"]
        smtp["smtp adapter"]
    end
    turnstile["Turnstile siteverify (external)"]
    browser -->|"POST form data"| cfroute
    browser -->|"POST form data"| noderoute
    cfroute --> endpoint
    noderoute --> endpoint
    endpoint --> handler
    handler -->|"HTTPS through the verifier"| turnstile
    handler --> port
    port --> cf
    port --> log
    port --> smtp
```

Each build has one of the two route modules. `src/build/target.ts:contactRouteIntegration` injects it, so the Worker bundle never includes the SMTP adapter.

| Component          | Responsibility                                              | Code                                                             |
| ------------------ | ----------------------------------------------------------- | ---------------------------------------------------------------- |
| Contact section    | Form markup, Turnstile widget, privacy text                 | `src/components/ContactSection.astro`                            |
| Browser script     | Sends with `fetch`, announces the result                    | `src/components/contact-form.ts`                                 |
| Route modules      | Pass the target's environment to the endpoint               | `src/contact/routes/cloudflare.ts`, `src/contact/routes/node.ts` |
| Endpoint           | Wires verifier and mail adapter, logs failures, answers 502 | `src/contact/endpoint.ts:createContactEndpoint`                  |
| Handler            | Parse, validate, verify, send, answer                       | `src/contact/handler.ts:handleContact`                           |
| Validation         | Field rules                                                 | `src/contact/validate.ts:validateSubmission`                     |
| Turnstile verifier | Calls siteverify                                            | `src/contact/turnstile.ts:createTurnstileVerifier`               |
| Port and selection | `MailPort` and the adapter named by `MAIL_ADAPTER`          | `src/contact/port.ts`, `src/contact/select.ts:selectMailAdapter` |
| Composition        | Subject, text, `Reply-To`, shared by the sending adapters   | `src/contact/compose.ts:composeMail`                             |
| Adapters           | Deliver or log                                              | `src/contact/adapters/`                                          |
| Container server   | Security headers; puts the runtime site key into the pages  | `src/server/main.ts`, `src/server/site-key.ts`                   |

## Message fields

Every value is trimmed before it is checked. A missing or non-text value counts as empty.

| Field     | Limits                 | Also rejected                                                       |
| --------- | ---------------------- | ------------------------------------------------------------------- |
| `name`    | 1 to 100 characters    | Control characters and U+2028, U+2029 (it becomes the mail subject) |
| `email`   | At most 254 characters | Anything but one `@`, no spaces or commas, and a dot in the domain  |
| `message` | 1 to 5000 characters   | Nothing else                                                        |

Lengths are JavaScript string lengths (UTF-16 code units), not visible characters. The form sets `required` and `type="email"` but no `maxlength`.

## Depends on / used by

- Uses: Cloudflare Turnstile, the Cloudflare `send_email` binding or an SMTP server (`nodemailer`).
- Used by: the home page, through `ContactSection.astro`.

## See also

[Flows](flows.md) · [Errors](../../operations/errors.md) · [Configuration](../../operations/config.md) · [Data classification](../../security/data-classification.md) · [Threat model](../../security/threat-model.md) · ADRs: [0007](../../adr/0007-contact-form-delivery-cloudflare-email.md), [0014](../../adr/0014-mail-delivery-port-and-adapters.md), [0021](../../adr/0021-preview-deployments-per-pull-request.md), [0037](../../adr/0037-nodemailer-smtp-adapter.md)
