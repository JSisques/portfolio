---
title: Deploy and rollback
owner: Javier Plaza Sisqués
sources:
  - .github/workflows/deploy.yml
  - .github/workflows/release-please.yml
  - .github/workflows/container.yml
  - wrangler.jsonc
verified: e14abf5
status: current
---

# Deploy and rollback

Environments and the flow are in [deployment](../architecture/deployment.md). Only released code is deployed ([ADR-0012](../adr/0012-deploy-on-release.md)).

## Deploy

1. Merge the release PR that `release-please.yml` maintains. It creates the `v*` tag and release.
2. `deploy.yml` builds that tag, runs `wrangler deploy --tag`, and runs a smoke check.

The daily run redeploys the latest published release. To redeploy by hand:

```sh
gh workflow run deploy.yml
```

Before the first release with the contact form, do the [production setup and delivery test](../contact-form.md).

## Verify

- The `Deploy production` job is green. Its smoke check only requests `https://jsisques.net/`.
- Open `/es/` and `/en/`, and check what the release changed.
- If the contact code or settings changed, send one message and confirm it arrives. This sends a real email.
- Logs: Cloudflare dashboard, Workers & Pages > `jsisques-net` > Logs.

## Roll back

1. Mark the bad release as a pre-release, or the daily run deploys it again ([README](../../README.md#cloudflare-setup)):

   ```sh
   gh release edit <bad-tag> --prerelease
   ```

2. Deploy the previous release:

   ```sh
   gh workflow run deploy.yml -f tag=<previous-tag>
   ```

   This rebuilds the old tag with current GitHub data and current production variables.

3. If that build fails or is too slow, roll the Worker back to an earlier version instead (needs the Editor role):

   ```sh
   pnpm exec wrangler rollback
   ```

4. Verify as above.

There is no database, so there is no migration to reverse. The first release has no earlier release to roll back to.

Container: run the previous version or `sha-` tag ([container](../container.md#tags)). The repository deploys the image nowhere.

## Open questions

- Who is told when the daily deploy fails? (owner: Javier Plaza Sisqués)
- How are Cloudflare and GitHub dashboard settings recovered? (owner: Javier Plaza Sisqués)
- Has a rollback ever been exercised? (owner: Javier Plaza Sisqués)
