---
# Source: the READMEs, roadmaps, ADRs, odd/tasks and workflows of the three
# repositories, and the npm registry (2026-12-24).
locale: es
visibility: both
group: "typescript-kits"
descriptions:
  "JSisques/ddd-kit": "Las piezas base de DDD, sin depender de ningún framework."
  "JSisques/nestjs-kit": "Lleva esas piezas a NestJS, para el servidor."
  "JSisques/react-kit": "Lleva esas piezas a React, para la interfaz."
title: "Kits de TypeScript"
summary: "Tres librerías con lo que se repite en cada aplicación: ddd-kit, nestjs-kit y react-kit."
story: "Tres librerías con lo que se repite en cada aplicación, para no volver a escribirlo. Todas siguen las mismas reglas de diseño, del servidor a la interfaz."
notes:
  - label: "Qué entra en un kit y qué no"
    href: "https://github.com/JSisques/ddd-kit/blob/main/docs/decisions/0010-the-kit-defines-how-to-work.md"
  - label: "Por qué es un paquete con subrutas"
    href: "https://github.com/JSisques/nestjs-kit/blob/main/docs/decisions/0003-one-package-with-a-subpath-per-module.md"
---

## El problema

En cada aplicación volvía a escribir lo mismo: las piezas base del dominio, los errores, los buses de comandos y consultas, la sesión, los formularios. No quería escribirlo otra vez en el siguiente proyecto, ni que cada uno lo resolviera de una forma distinta.

## Qué hace

Lo que se repite, en el servidor y en la interfaz:

- **Dominio y aplicación.** Entidades, agregados, objetos de valor, criterios de búsqueda y los buses de comandos, consultas y eventos.
- **Servidor.** Registro de logs, CQRS, errores HTTP, validación y comprobaciones de salud para NestJS.
- **Interfaz.** Cliente HTTP, consultas, sesión, formularios, errores y el estado de los listados para React.

Cada pieza va a un kit según de qué depende:

- Si funciona sin framework (un contrato, una clase base, una función pura), va a `ddd-kit`.
- Si necesita un módulo, un decorador o un guard de NestJS, va a `nestjs-kit`.
- Si necesita un hook, un contexto o un provider de React, va a `react-kit`.
- Si solo sirve a un producto, se queda en la aplicación.

`nestjs-kit` y `react-kit` dependen de `ddd-kit`, nunca al revés.

## Cómo se construyó

TypeScript, con pnpm y Vitest. Cada kit es un solo paquete de npm con una subruta por parte, así que la aplicación instala solo las dependencias de lo que importa.

Las decisiones quedan como ADR en cada repositorio, y el trabajo se documenta antes en `odd/tasks/`: qué se pide, en qué tareas se divide y qué pasó. En `ddd-kit` parte de ese trabajo lo hacen agentes de IA, y [el documento de cada tarea lo anota](https://github.com/JSisques/ddd-kit/blob/main/odd/tasks/domain-event-envelope.md).

La integración continua pasa la comprobación de tipos, el lint, los tests y la compilación. release-please prepara cada versión, y al publicarla un flujo de GitHub Actions la sube a npm.

## Decisiones

- **El kit define cómo se trabaja, no la infraestructura.** `ddd-kit` trae los contratos, la lógica sin framework y adaptadores en memoria. Los adaptadores reales no van ahí ([qué entra en el kit](https://github.com/JSisques/ddd-kit/blob/main/docs/decisions/0010-the-kit-defines-how-to-work.md)).
- **Lo que comparten las aplicaciones NestJS va en `nestjs-kit`.** Así cada aplicación no escribe los mismos adaptadores ([cómo conecta con NestJS](https://github.com/JSisques/nestjs-kit/blob/main/docs/decisions/0001-the-kit-connects-ddd-kit-to-nestjs.md)).
- **`react-kit` no trae componentes visuales.** Cada proyecto tiene su diseño ([cómo conecta con React](https://github.com/JSisques/react-kit/blob/main/docs/decisions/0001-the-kit-connects-ddd-kit-to-react.md)).
- **Un paquete con subrutas, no un monorepo.** Una sola versión y un solo changelog por kit. A cambio, un cambio que rompe en una parte sube la versión de todas ([la decisión](https://github.com/JSisques/nestjs-kit/blob/main/docs/decisions/0003-one-package-with-a-subpath-per-module.md)).
- **Los errores siguen un estándar.** Las respuestas de error usan Problem Details (RFC 9457), y el cliente lee el mismo formato que escribe el servidor ([los errores](https://github.com/JSisques/ddd-kit/blob/main/docs/decisions/0005-errors-are-rfc-9457-problem-details.md)).

## Estado

Los tres están en `0.x`: cualquier versión menor puede romper la API, y el changelog lo avisa.

Publicado en npm:

- [`@jsisques/ddd-kit`](https://www.npmjs.com/package/@jsisques/ddd-kit) 0.5.0.
- [`@jsisques/nestjs-kit`](https://www.npmjs.com/package/@jsisques/nestjs-kit) 0.1.0: contexto de ejecución, logs, CQRS, errores HTTP y salud.
- [`@jsisques/react-kit`](https://www.npmjs.com/package/@jsisques/react-kit) 0.1.0: cliente HTTP, composición, consultas, sesión, errores, formularios y listados.

Lo siguiente, ya en el repositorio pero sin publicar: en `nestjs-kit`, los adaptadores de MikroORM y TypeORM, MCP, GraphQL, métricas, mensajería y autenticación; en `react-kit`, los adaptadores para axios y Apollo.
