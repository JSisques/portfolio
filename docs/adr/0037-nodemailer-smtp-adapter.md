---
title: "37. nodemailer for the SMTP mail adapter"
owner: Javier Plaza Sisqués
sources: []
verified: e14abf5
status: current
---

# 37. nodemailer for the SMTP mail adapter

- Status: Accepted
- Date: 2026-11-29

## Context

The container image (ADR-0013) delivers contact form messages through the SMTP adapter of the mail port (ADR-0014). The adapter needs an SMTP client: connection, STARTTLS or implicit TLS, authentication, and message encoding. Writing one by hand means maintaining that protocol code. The Cloudflare Worker cannot open raw SMTP connections, so the client must never reach the Worker bundle.

## Decision

- The SMTP adapter uses [nodemailer](https://nodemailer.com/), pinned to an exact version (ADR-0032).
- Only the Node contact route imports the adapter. The Cloudflare route is a separate module, so the Worker bundle never contains nodemailer.
- The adapter is configured with environment variables at runtime: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_RECIPIENT`, and `MAIL_FROM`. None of them is baked into the image.

## Consequences

- One mature dependency with no runtime dependencies of its own handles the SMTP protocol.
- Tests inject a fake transport, so they never open a connection.
- Renovate keeps nodemailer updated like any other dependency.
