---
# Source: the repository README, its ADRs and releases (2026-12-10).
locale: es
visibility: both
repository: "JSisques/homelab"
title: "homelab"
summary: "Infraestructura como código para mi homelab: un servidor Proxmox que se reconstruye entero desde un único repositorio."
story: "El repositorio y un archivo de secretos bastan para levantarlo todo con Proxmox, OpenTofu, Ansible y Docker Compose, sin Kubernetes. Cada versión publicada la aplica un agente dentro de la red local, así que nada entra desde internet para desplegar."
notes:
  - label: "Un único camino de despliegue: ADR-0001"
    href: "https://github.com/JSisques/homelab/blob/main/docs/decisions/0001-single-deployment-path.md"
  - label: "Despliegue por pull: ADR-0004"
    href: "https://github.com/JSisques/homelab/blob/main/docs/decisions/0004-pull-based-deployment.md"
  - label: "Gestión de secretos: ADR-0006"
    href: "https://github.com/JSisques/homelab/blob/main/docs/decisions/0006-secrets-management.md"
---

## El problema

Un homelab montado a mano acaba siendo un servidor que solo entiende quien lo configuró, y solo mientras se acuerda. Si el disco muere, reconstruirlo significa recordar cada paso. Además, desplegar desde fuera obliga a abrir la red de casa a internet.

## Qué hace

Si el servidor muere, dos cosas lo devuelven todo: este repositorio, con todo el código y la configuración, y un archivo `.env` con los secretos, que vive fuera del repositorio. El estado de OpenTofu se guarda cifrado en AWS S3, así que también sobrevive al servidor.

Hoy gestiona:

- **El propio host Proxmox**: instalación desatendida, configuración, montaje del NAS y una ventana de reinicio los sábados a las 04:00.
- **El agente de despliegue**: consulta GitHub cada 5 minutos y aplica cada nueva versión con OpenTofu y Ansible.
- **Monitorización**: Prometheus, Alertmanager con avisos a Telegram, Grafana y Loki.
- **Red**: dos réplicas de AdGuard Home y un proxy de salida con un bot para aprobar dominios temporales.
- **IA**: Engram Cloud con copia de seguridad cifrada diaria, y smith, un agente que convierte una issue en una pull request. Trabaja con OpenCode y Claude Code en un contenedor desechable sin credenciales, sin acceso a la red local, y solo sale a internet a través del proxy.

## Cómo se construyó

Un único camino de despliegue: Proxmox, OpenTofu, Ansible y Docker Compose, sin Kubernetes. Cada dominio es una carpeta en la raíz del repositorio, y cada contenedor LXC se declara en el inventario de su dominio: borrar la carpeta elimina el servicio entero.

Un cambio llega al servidor así: pull request con squash merge a `main`, release-please abre la PR de versión, al fusionarla se crea la etiqueta, y el agente de despliegue la ve en menos de 5 minutos. Aplica el cambio tras una comprobación del plan y con un bloqueo de despliegue, revisa la salud de los contenedores modificados y avisa por Telegram si algo falla.

Cada pull request pasa por gitleaks, actionlint, shellcheck, ansible-lint, `tofu validate` y `tofu test`, la validación de la configuración de monitorización, pruebas end-to-end de los servicios de red e IA, y ruff y pytest para el código Python.

[REAL DATA]: qué agentes o harness usaste para construirlo y cómo.

## Decisiones

Cada decisión tiene su ADR en [`docs/decisions/`](https://github.com/JSisques/homelab/tree/main/docs/decisions). Las que más lo definen:

- **Pull, nunca push.** Nada entra desde internet a la red de casa para desplegar ([ADR-0004](https://github.com/JSisques/homelab/blob/main/docs/decisions/0004-pull-based-deployment.md)).
- **La versión es la señal.** Cada etiqueta publicada la aplica automáticamente el agente dentro de la red local.
- **Siempre hacia delante.** Los arreglos van por Git como una versión nueva, nunca a mano en el servidor ([ADR-0009](https://github.com/JSisques/homelab/blob/main/docs/decisions/0009-roll-forward.md)).
- **Acceso solo por VPN.** Nada se publica en internet si hay alternativa ([ADR-0010](https://github.com/JSisques/homelab/blob/main/docs/decisions/0010-vpn-only-access.md)).

## Estado

La última versión publicada es la v0.3.3. El resto del catálogo (multimedia, herramientas, automatización, almacenamiento, juegos y la VPN) está planificado y documentado, pero todavía no está construido.
