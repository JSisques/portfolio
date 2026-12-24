---
title: "Contact form: flows"
owner: Javier Plaza Sisqués
sources:
  - src/contact/**
  - src/components/contact-form.ts
  - src/components/ContactSection.astro
verified: e14abf5
status: current
---

# Flows

## Submission

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant B as Browser script
    participant A as Astro origin check
    participant H as Endpoint and handler
    participant T as Turnstile
    participant M as Mail adapter
    V->>B: submit
    B->>A: POST /api/contact
    alt cross-site form post
        A-->>B: 403 plain text
    else passes
        A->>H: request
        alt unreadable body or invalid fields
            H-->>B: 400 invalid with field names
        else no token
            H-->>B: 403 spam
        else token present
            H->>T: siteverify
            alt not success
                H-->>B: 403 spam
            else success
                H->>M: send
                alt send or configuration fails
                    H-->>B: 502 error
                else accepted
                    H-->>B: 200 sent
                end
            end
        end
    end
```

- The origin check is Astro's `checkOrigin`. It lets through a request without `Sec-Fetch-Site` and `Origin`, so it does not stop scripts. It also skips content types a form cannot send.
- A missing `TURNSTILE_SECRET_KEY` gives 502, but only when the request carries a token.
- A siteverify network error, non-OK status, or non-JSON answer counts as not verified: 403, not 502. Only `success` is checked.
- The endpoint sends the `CF-Connecting-IP` header, when present, as `remoteip`.
- The handler sets `cache-control: no-store` and `x-content-type-options: nosniff` on its answers.

Messages and causes: [errors.md](../../operations/errors.md).

## Adapter selection

The adapter is chosen at send time, so invalid and unverified submissions are answered first.

```mermaid
flowchart TD
    start["MAIL_ADAPTER"] --> q{"value"}
    q -->|"cloudflare"| c{"SEND_EMAIL, CONTACT_RECIPIENT, MAIL_FROM set"}
    c -->|"yes"| cfa["cloudflare adapter"]
    c -->|"no"| err["502"]
    q -->|"smtp"| s{"Node target"}
    s -->|"no"| err
    s -->|"yes"| v{"SMTP settings valid"}
    v -->|"yes"| sa["smtp adapter"]
    v -->|"no"| err
    q -->|"log, unset, unknown"| la["log adapter: one log line, answers sent"]
```

With `MAIL_ADAPTER` unset or misspelled, the visitor sees "sent" and the message is discarded. Variables: [config.md](../../operations/config.md).

## Browser side

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser script
    participant API as /api/contact
    participant W as Turnstile widget
    B->>B: disable button, announce loading
    B->>API: fetch with the form data
    alt no response
        API--xB: network failure
        B->>B: announce error
    else invalid with field names
        API-->>B: 400
        B->>B: mark fields, focus the first, announce invalid
    else any other answer
        API-->>B: status or unreadable body
        B->>W: reset
        B->>B: announce sent, spam or error
    end
    B->>B: enable button
```

- The widget is reset on every answer except "invalid", because a token verifies once. A network failure does not reset it.
- The form is cleared only on "sent".
- The browser's own `required` and email checks run before the script.

> Inferred: without JavaScript the form posts natively and the visitor gets the JSON answer (403 at best), since the Turnstile widget needs JavaScript.

## Retries, timeouts, idempotency

There are none. The code sets no timeout on siteverify or on the mail send, never retries, and has no idempotency key: a second submission sends a second email.
