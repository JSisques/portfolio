---
# Source: the repository description and its ADRs (2026-12-10).
locale: es
visibility: both
repository: "JSisques/portfolio"
title: "jsisques.net"
summary: "Esta web: portfolio en español e inglés, con el CV en PDF generado a partir del mismo contenido."
story: "La construyo con Astro, TypeScript estricto y Tailwind CSS sobre Cloudflare, con TDD. Agentes de IA escriben el código siguiendo un flujo documentado, y cada decisión queda registrada como ADR en el repositorio."
notes:
  - label: "Por qué Astro: ADR-0004"
    href: "https://github.com/JSisques/portfolio/blob/main/docs/adr/0004-astro-as-web-framework.md"
  - label: "El CV sale del contenido: ADR-0029"
    href: "https://github.com/JSisques/portfolio/blob/main/docs/adr/0029-cv-generated-from-site-content.md"
  - label: "Reglas para agentes: ADR-0030"
    href: "https://github.com/JSisques/portfolio/blob/main/docs/adr/0030-agent-instructions-and-workflow-docs.md"
---

## El problema

Quería una web personal que no se quedara en decir cómo trabajo, sino que lo enseñara. Un portfolio suele ser un escaparate cerrado: no se ve cómo se ha hecho ni por qué es así. Además, mantener a mano la web y el CV por separado acaba en dos versiones de mi trayectoria que no coinciden.

## Qué hace

- Presenta quién soy, mi experiencia y mis proyectos, en español y en inglés, con la misma URL en los dos idiomas salvo el prefijo.
- Muestra los proyectos con datos reales de GitHub (lenguaje, estrellas, última actualización) y un texto propio, traducido, para cada uno.
- Genera el CV en PDF, en los dos idiomas, a partir del mismo contenido que la web.
- Incluye un formulario de contacto protegido con Cloudflare Turnstile que no guarda nada: el mensaje se envía por correo.

## Cómo se construyó

Astro, TypeScript estricto y Tailwind CSS, con pnpm. La web se publica en Cloudflare Workers y también como imagen de contenedor en GHCR, con el mismo código y dos objetivos de compilación.

La escriben agentes de IA siguiendo un flujo documentado en el propio repositorio: un único `AGENTS.md` con las reglas para cualquier agente, un documento de tareas por funcionalidad en `odd/tasks/`, y TDD obligatorio: cada comportamiento empieza con un test que falla. Las decisiones nuevas no las toma un agente por su cuenta: se proponen, las apruebo y quedan como ADR.

Cada pull request pasa por formato, lint, comprobación de tipos, tests unitarios y de integración con Vitest, tests end-to-end con Playwright, auditorías de Lighthouse con 100 en accesibilidad, buenas prácticas y SEO, y la compilación de la imagen de contenedor. Cada PR tiene su propio despliegue de previsualización.

## Decisiones

Todas las decisiones relevantes están registradas como ADR en [`docs/adr/`](https://github.com/JSisques/portfolio/tree/main/docs/adr). Algunas de las que más forma le dan:

- **Datos de GitHub en la compilación.** Si la API de GitHub falla, la compilación falla y se mantiene el último despliegue bueno; nunca se publica una sección de proyectos rota ([ADR-0036](https://github.com/JSisques/portfolio/blob/main/docs/adr/0036-fail-build-on-github-api-failure.md)).
- **Una sola fuente para la web y el CV.** Cada entrada indica si se muestra en la web, en el CV o en los dos ([ADR-0029](https://github.com/JSisques/portfolio/blob/main/docs/adr/0029-cv-generated-from-site-content.md)).
- **Cabeceras de seguridad y CSP estricta definidas en un solo sitio**, con scripts en línea permitidos solo por hash ([ADR-0033](https://github.com/JSisques/portfolio/blob/main/docs/adr/0033-security-headers-csp-codeql.md)).
- **Versiones automáticas con release-please** a partir de Conventional Commits ([ADR-0011](https://github.com/JSisques/portfolio/blob/main/docs/adr/0011-release-please-versioning.md)).

## Estado

Está publicada en [jsisques.net](https://jsisques.net) y sigue creciendo: esta misma página de detalle es una de las últimas incorporaciones.
