---
# Source: the repository README, its ADRs and releases (2026-12-10).
locale: en
visibility: both
repository: "JSisques/homelab"
title: "homelab"
summary: "Infrastructure as code for my homelab: one Proxmox server, rebuilt entirely from a single repository."
story: "The repository and one secrets file are enough to rebuild everything with Proxmox, OpenTofu, Ansible and Docker Compose, without Kubernetes. Every release is applied by an agent inside the local network, so nothing enters from the internet to deploy."
notes:
  - label: "One deployment path: ADR-0001"
    href: "https://github.com/JSisques/homelab/blob/main/docs/decisions/0001-single-deployment-path.md"
  - label: "Pull-based deployment: ADR-0004"
    href: "https://github.com/JSisques/homelab/blob/main/docs/decisions/0004-pull-based-deployment.md"
  - label: "Secrets management: ADR-0006"
    href: "https://github.com/JSisques/homelab/blob/main/docs/decisions/0006-secrets-management.md"
---

## The problem

A homelab set up by hand ends up as a server only the person who configured it understands, and only while they remember. If the disk dies, rebuilding it means remembering every step. And deploying from outside means opening the home network to the internet.

## What it does

If the server dies, two things bring everything back: this repository, with all the code and configuration, and a `.env` file with the secrets, kept outside the repository. The OpenTofu state is stored encrypted in AWS S3, so it survives the server too.

Today it manages:

- **The Proxmox host itself**: unattended install, configuration, the NAS mount, and a reboot window on Saturdays at 04:00.
- **The deploy agent**: it polls GitHub every 5 minutes and applies each new release with OpenTofu and Ansible.
- **Monitoring**: Prometheus, Alertmanager with alerts to Telegram, Grafana and Loki.
- **Network**: two AdGuard Home replicas and an egress proxy with a bot that approves temporary domains.
- **AI**: Engram Cloud with a daily encrypted backup, and smith, an agent that turns an issue into a pull request. It works with OpenCode and Claude Code in a disposable container without credentials, with no access to the local network, and reaches the internet only through the proxy.

## How it was built

One deployment path: Proxmox, OpenTofu, Ansible and Docker Compose, without Kubernetes. Each domain is a folder at the repository root, and each LXC container is declared in its domain's inventory: deleting the folder removes the whole service.

A change reaches the server like this: a pull request squash-merged to `main`, release-please opens the release pull request, merging it creates the tag, and the deploy agent sees it within 5 minutes. It applies the change behind a plan guard and a deploy lock, checks the health of the changed containers, and alerts on Telegram when something fails.

Every pull request runs gitleaks, actionlint, shellcheck, ansible-lint, `tofu validate` and `tofu test`, validation of the monitoring configuration, end-to-end checks of the network and AI services, and ruff and pytest for the Python code.

[REAL DATA]: which agents or harnesses you used to build it, and how.

## Decisions

Every decision has its ADR in [`docs/decisions/`](https://github.com/JSisques/homelab/tree/main/docs/decisions). The ones that define it most:

- **Pull, never push.** Nothing from the internet enters the home network to deploy ([ADR-0004](https://github.com/JSisques/homelab/blob/main/docs/decisions/0004-pull-based-deployment.md)).
- **The release is the signal.** Every published tag is applied automatically by the agent inside the local network.
- **Roll forward.** Fixes go through Git as a new release, never by hand on the server ([ADR-0009](https://github.com/JSisques/homelab/blob/main/docs/decisions/0009-roll-forward.md)).
- **VPN-only access.** Nothing is published to the internet when there is an alternative ([ADR-0010](https://github.com/JSisques/homelab/blob/main/docs/decisions/0010-vpn-only-access.md)).

## Status

The latest release is v0.3.3. The rest of the catalog (media, tools, automation, storage, games, and the VPN) is planned and documented, but not built yet.
