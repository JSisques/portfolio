import type { IncomingMessage, ServerResponse } from "node:http";

export type NodeHandler = (
  req: IncomingMessage,
  res: ServerResponse,
) => void | Promise<void>;

export interface RequestListenerOptions {
  // The Astro Node adapter handler: static files, then the on-demand routes.
  handler: NodeHandler;
  // ADR-0033: `securityHeaders` from src/security/headers.ts, never redefined.
  headers: Readonly<Record<string, string>>;
  // Pages rewritten with the runtime Turnstile site key, by URL pathname.
  pages: ReadonlyMap<string, string>;
}

// The container's request listener: every response carries the security
// headers. They are set before the handler runs, so the static server and
// Astro add their own headers on top of them.
export function createRequestListener({
  handler,
  headers,
  pages,
}: RequestListenerOptions): (
  req: IncomingMessage,
  res: ServerResponse,
) => void {
  return (req, res) => {
    for (const [name, value] of Object.entries(headers)) {
      res.setHeader(name, value);
    }
    if (req.method === "GET" || req.method === "HEAD") {
      const { pathname } = new URL(req.url ?? "/", "http://localhost");
      const page = pages.get(pathname);
      if (page !== undefined) {
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(page),
        });
        res.end(req.method === "HEAD" ? undefined : page);
        return;
      }
    }
    // An error the handler does not answer itself must not become an
    // unhandled rejection, which would stop the process.
    Promise.resolve()
      .then(() => handler(req, res))
      .catch((error: unknown) => {
        console.error(`node server: ${String(error)}`);
        if (!res.headersSent) res.writeHead(500);
        res.end();
      });
  };
}
