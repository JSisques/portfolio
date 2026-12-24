---
title: "Container image"
owner: Javier Plaza Sisqués
sources:
  - Dockerfile
  - src/server/**
  - src/contact/adapters/smtp.ts
  - src/contact/select.ts
  - tests/container/**
  - .github/workflows/container.yml
verified: e14abf5
status: current
---

# Container image

A portable image of the complete site, contact form included, for running it outside Cloudflare (ADR-0013). Production stays on Cloudflare; the image is the alternative deployment path. Decisions: ADR-0013, ADR-0014, ADR-0033, ADR-0037.

## Tags

The `Container image` workflow (`.github/workflows/container.yml`) publishes `ghcr.io/jsisques/portfolio`:

| Event                     | Tag                               |
| ------------------------- | --------------------------------- |
| Push to `main`            | `sha-<full commit>`               |
| Release tag `vX.Y.Z` push | `X.Y.Z` (and `sha-<full commit>`) |

There is no `latest` tag: deploy a version or a commit explicitly.

## How it works

- `BUILD_TARGET=node pnpm build` builds the Node target: the same prerendered pages and the same `/api/contact` route as the Cloudflare build, with the Astro Node adapter instead of the Worker.
- `node src/server/main.ts` serves `dist/`. It applies `securityHeaders` from `src/security/headers.ts` to every response (pages, assets, and the contact endpoint) (ADR-0033).
- GitHub project data is fetched when the image is built and is frozen in it. The daily refresh (ADR-0005) only applies to Cloudflare.
- The image contains no secrets. Every setting below is an environment variable of the running container.

## Run it

```sh
docker run --rm --publish 8080:8080 \
  --env MAIL_ADAPTER=smtp \
  --env SMTP_HOST=smtp.example.com \
  --env SMTP_USER=<user> --env SMTP_PASS=<password> \
  --env CONTACT_RECIPIENT=<inbox that receives the messages> \
  --env MAIL_FROM=contact@example.com \
  --env TURNSTILE_SITE_KEY=<site key> \
  --env TURNSTILE_SECRET_KEY=<secret key> \
  ghcr.io/jsisques/portfolio:<tag>
```

Then open `http://localhost:8080/`. Serve it behind a reverse proxy that terminates HTTPS: the headers include HSTS.

| Variable               | Default    | Purpose                                                                        |
| ---------------------- | ---------- | ------------------------------------------------------------------------------ |
| `PORT`                 | `8080`     | Listening port.                                                                |
| `HOST`                 | `0.0.0.0`  | Listening address.                                                             |
| `MAIL_ADAPTER`         | log-only   | `smtp` delivers; `log`, unset, or unknown only logs and never sends.           |
| `SMTP_HOST`            |            | SMTP server. Required with `smtp`.                                             |
| `SMTP_PORT`            | 587 or 465 | 465 when `SMTP_SECURE=true`, otherwise 587.                                    |
| `SMTP_SECURE`          | `false`    | `true` for implicit TLS. Otherwise STARTTLS is used when the server offers it. |
| `SMTP_USER`            |            | SMTP user. Optional; requires `SMTP_PASS`.                                     |
| `SMTP_PASS`            |            | SMTP password.                                                                 |
| `CONTACT_RECIPIENT`    |            | Address that receives the messages. Required with `smtp`.                      |
| `MAIL_FROM`            |            | Sender address. Required with `smtp`. The visitor's address is the `Reply-To`. |
| `TURNSTILE_SITE_KEY`   | test key   | Public site key of a Turnstile widget for the host that serves the image.      |
| `TURNSTILE_SECRET_KEY` |            | Turnstile secret key. Without it every valid submission is answered `502`.     |

`TURNSTILE_SITE_KEY` is read at startup: the image is built with Cloudflare's public test site key and the server replaces it in the pages it serves, without changing the files, so it works on a read-only filesystem. Without it the form keeps the test key, which only works with the test secret `1x0000000000000000000000000000000AA`. A key with characters other than letters, digits, `-`, and `_` stops the server.

The contact endpoint answers like on Cloudflare (`400`, `403`, `502`; see [contact-form.md](contact-form.md#troubleshooting)). A configuration or SMTP error is logged with a line starting with `contact endpoint:`.

## Build and test it locally

```sh
docker build --build-arg GITHUB_DATA_FIXTURE=tests/e2e/fixtures/github.json -t jsisques-net:local .
docker run --rm --detach --name site --publish 8080:8080 \
  --env MAIL_ADAPTER=smtp --env TURNSTILE_SITE_KEY=0x4AAAAAAAContainerTestKey jsisques-net:local
CONTAINER_TURNSTILE_SITE_KEY=0x4AAAAAAAContainerTestKey pnpm test:container
docker stop site
```

`pnpm test:container` runs `tests/container/` against `CONTAINER_URL` (default `http://localhost:8080`). The container has no Turnstile secret, so no test reaches Turnstile or a mail server. The pull request job `Container` in CI runs the same steps.

To build with real GitHub data, drop the fixture argument and pass a token as a build secret, which never becomes an image layer:

```sh
GITHUB_TOKEN=<token> docker build --secret id=github_token,env=GITHUB_TOKEN -t jsisques-net:local .
```

Without Docker: `BUILD_TARGET=node pnpm build`, then `node src/server/main.ts`.

> **Pending:** real SMTP delivery from the image has not been tested yet; the SMTP adapter is covered by unit tests with a fake transport. Send one submission with a real SMTP server and Turnstile widget before relying on the image.
