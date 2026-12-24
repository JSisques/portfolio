---
title: Data classification
owner: Javier Plaza Sisqués
sources:
  - src/contact/**
  - src/security/headers.ts
  - src/components/ContactSection.astro
  - src/components/ThemeToggle.astro
  - src/components/WebAnalytics.astro
  - src/activity/github.ts
  - src/projects/github.ts
  - src/i18n/ui.ts
  - .github/workflows/**
verified: e14abf5
status: current
---

# Data classification

Classes: public, internal, personal, restricted (credentials). The repository has no database and writes no submission to storage.

| Data                           | Class      | Where it lives                                                                                                            | Retention                                   |
| ------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Contact name, email, message   | personal   | Request memory, then the email in the owner's mailbox (and the mail provider)                                             | TBD (owner: Javier Plaza Sisqués)           |
| Log-adapter line               | personal   | Runtime logs: name length, message length, sender's email domain                                                          | TBD (owner: Javier Plaza Sisqués)           |
| Error lines                    | internal   | Runtime logs: `String(error)` (`src/contact/endpoint.ts`)                                                                 | TBD (owner: Javier Plaza Sisqués)           |
| Turnstile token and visitor IP | personal   | Sent to Turnstile siteverify; the IP comes from `CF-Connecting-IP`                                                        | Set by Cloudflare, not by the repository    |
| Theme choice                   | internal   | `localStorage` key `theme` in the visitor's browser                                                                       | Until the visitor clears it                 |
| Analytics                      | internal   | Cloudflare Web Analytics, production only ([ADR-0025](../adr/0025-cloudflare-web-analytics.md))                           | TBD (owner: Javier Plaza Sisqués)           |
| Secrets                        | restricted | Worker secrets, GitHub secrets, container environment ([config](../operations/config.md))                                 | Rotation: TBD (owner: Javier Plaza Sisqués) |
| Public GitHub data             | public     | Baked into the built pages                                                                                                | Until the next build                        |
| Private repository entries     | restricted | Build memory only: `parseContributions` reads `isPrivate` and drops them ([ADR-0043](../adr/0043-build-calendar-data.md)) | Discarded after the build                   |

- In transit: the GitHub and Turnstile calls use HTTPS URLs. SMTP uses implicit TLS with `SMTP_SECURE=true`, otherwise STARTTLS only if the server offers it (`src/contact/adapters/smtp.ts`).
- At rest: the repository configures no encryption because it stores no submission.
- The privacy notice (`src/i18n/ui.ts`) says messages are "not stored anywhere". The delivered email stays in the owner's mailbox.

> Inferred: an error from a mail provider could quote an address, so error lines can contain personal data.

## Open questions

- Who is the GDPR controller, what is the legal basis, and how are data subject requests handled? (owner: Javier Plaza Sisqués)
- How long are emails, logs, and analytics kept? (owner: Javier Plaza Sisqués)
- How and when are secrets rotated? (owner: Javier Plaza Sisqués)
