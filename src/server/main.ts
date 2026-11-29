// The container entry point (ADR-0013): `node src/server/main.ts` after
// `BUILD_TARGET=node pnpm build`. Node runs this file with type stripping,
// so it and the modules it imports use `.ts` import paths.
import { createServer } from "node:http";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { securityHeaders } from "../security/headers.ts";
import { createRequestListener, type NodeHandler } from "./listener.ts";
import { loadSiteKeyPages } from "./site-key.ts";

const distDir =
  process.env.DIST_DIR ??
  fileURLToPath(new URL("../../dist/", import.meta.url));

// The adapter's standalone entry would start its own server on import,
// without the security headers; this server wraps its handler instead.
process.env.ASTRO_NODE_AUTOSTART = "disabled";
const { handler } = (await import(
  pathToFileURL(join(distDir, "server", "entry.mjs")).href
)) as { handler: NodeHandler };

const siteKey = process.env.TURNSTILE_SITE_KEY;
const pages = await loadSiteKeyPages(join(distDir, "client"), siteKey);
if (!siteKey) {
  console.warn(
    "TURNSTILE_SITE_KEY is not set: the contact form uses the Turnstile test key",
  );
}

const host = process.env.HOST ?? "0.0.0.0";
const port = Number(process.env.PORT ?? 8080);
const server = createServer(
  createRequestListener({ handler, headers: securityHeaders, pages }),
);
server.listen(port, host, () => {
  console.log(`jsisques.net listening on http://${host}:${port}`);
});

// PID 1 in the container gets no default signal handling: stop cleanly so
// `docker stop` does not wait for the kill timeout.
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.once(signal, () => {
    server.close(() => process.exit(0));
    server.closeAllConnections();
  });
}
