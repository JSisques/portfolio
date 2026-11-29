import type { APIRoute } from "astro";
import { createSmtpMailPortFromEnv, type SmtpEnv } from "../adapters/smtp.js";
import { createContactEndpoint, type ContactEnv } from "../endpoint.js";

// ADR-0013, ADR-0014: the contact route of the container image (Node
// target, injected by src/build/target.ts). The configuration is read from
// the container's environment at runtime; nothing is baked into the image.
export const prerender = false;

const endpoint = createContactEndpoint(
  process.env as ContactEnv & SmtpEnv,
  fetch,
  { smtp: (env) => createSmtpMailPortFromEnv(env) },
);

export const POST: APIRoute = ({ request }) => endpoint(request);
