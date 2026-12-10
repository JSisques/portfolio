---
# Source: the owner's LinkedIn post, the repository README and its ADRs (2026-12-10).
locale: es
visibility: both
repository: "JSisques/agent-radar"
title: "opencode-agent-radar"
summary: "Plugin para la TUI de OpenCode que muestra qué hace cada subagente: herramienta actual, tiempo, contexto, tokens y coste."
story: "Trabajo con un agente orquestador que delega en subagentes, y cuando lanzaba varios a la vez solo sabía que estaban trabajando. Lo construí para ver una línea por subagente en la barra lateral y un panel con el detalle de la sesión, y de paso entender cómo funciona OpenCode por dentro. Es open source y está publicado en npm."
notes:
  - label: "Una fila por lanzamiento: ADR-0002"
    href: "https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0002-one-row-per-launch.md"
  - label: "Reglas de agregación: ADR-0003"
    href: "https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0003-aggregation-rules.md"
---

## El problema

Trabajo con un agente orquestador que delega en subagentes. Cuando lanza tres en paralelo, la TUI de OpenCode dice que se han lanzado, pero no qué está haciendo cada uno ahora mismo, cuánto tiempo lleva, cuántos tokens ha gastado, cómo de lleno tiene el contexto ni cuánto cuesta.

Los plugins de uso que ya existían daban totales de toda la sesión, y el detalle de un subagente solo al entrar en su vista. Yo quería verlos todos a la vez, uno al lado del otro.

## Qué hace

- **Una fila por cada lanzamiento de subagente**: dos ejecuciones de `explore` son dos filas, para poder compararlas.
- **Barra lateral en vivo**: lista solo los subagentes que están trabajando, con su herramienta actual y el tiempo que llevan.
- **Resumen en el pie**: cuántos subagentes hay en marcha, a cualquier profundidad, aunque la barra lateral esté cerrada.
- **Detalle bajo demanda**: con `/agent-radar` se abre un panel con el resumen de la sesión, los subagentes en curso y el historial de los terminados, con modelo, contexto, tokens y coste.

## Cómo se construyó

Es un monorepo con Turborepo y pnpm, en TypeScript estricto, con arquitectura de puertos y adaptadores: las reglas de agregación no saben nada de OpenCode ni del terminal. Un adaptador convierte las sesiones de OpenCode en instantáneas, el núcleo construye el árbol de subagentes y aplica las reglas, y la interfaz solo pinta el resultado.

Cada regla está especificada antes de implementarse y fijada con tests unitarios en el núcleo: una fila por lanzamiento, en curso frente a historial, anidamiento, coste y tokens del subárbol, y el resumen de la sesión. El plugin se empaqueta con esbuild y Babel para el renderizador de OpenTUI.

Se publica en npm automáticamente: release-please crea la versión y el flujo de publicación la sube con trusted publishing (OIDC) y procedencia, sin tokens guardados.

[REAL DATA]: qué agentes o harness usaste para construirlo y cómo.

## Decisiones

Las decisiones están documentadas como ADR en el sitio de documentación del proyecto:

- **Una fila por lanzamiento**, no por tipo de agente ([ADR-0002](https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0002-one-row-per-launch.md)).
- **Reglas de agregación explícitas** para el coste, los tokens y el tiempo ([ADR-0003](https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0003-aggregation-rules.md)).
- **Barra lateral para lo que está vivo, panel de detalle para el historial** ([ADR-0004](https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0004-sidebar-live-detail-history.md)).
- **El núcleo va empaquetado dentro del plugin** y nunca se publica por separado ([ADR-0005](https://github.com/JSisques/agent-radar/blob/main/apps/docs/src/content/docs/adr/0005-bundle-core-into-plugin.md)).

## Estado

Versión 0.1.0, publicada en npm como `opencode-agent-radar` y usada en OpenCode 2.4.1. Lo siguiente en la hoja de ruta es destacar los subagentes que están esperando un permiso o un formulario.
