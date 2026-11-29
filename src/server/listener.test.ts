import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it, vi } from "vitest";
import { securityHeaders } from "../security/headers.ts";
import { createRequestListener, type NodeHandler } from "./listener.ts";

const servers: Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers
      .splice(0)
      .map((server) => new Promise((resolve) => server.close(resolve))),
  );
});

// Stands in for the Astro handler: answers with its own headers and body.
const astroHandler: NodeHandler = (req, res) => {
  res.writeHead(201, { "content-type": "application/json", "x-astro": "1" });
  res.end(JSON.stringify({ url: req.url }));
};

async function serve(pages = new Map<string, string>()): Promise<string> {
  const server = createServer(
    createRequestListener({
      handler: astroHandler,
      headers: securityHeaders,
      pages,
    }),
  );
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

function expectSecurityHeaders(response: Response) {
  for (const [name, value] of Object.entries(securityHeaders)) {
    expect(response.headers.get(name), name).toBe(value);
  }
}

describe("createRequestListener", () => {
  it("adds every security header to the Astro handler's responses", async () => {
    const base = await serve();

    const response = await fetch(`${base}/api/contact`, { method: "POST" });

    expect(response.status).toBe(201);
    expect(response.headers.get("x-astro")).toBe("1");
    expect(await response.json()).toEqual({ url: "/api/contact" });
    expectSecurityHeaders(response);
  });

  it("serves the site-key pages from memory with the security headers", async () => {
    const base = await serve(new Map([["/es/", "<p>real key</p>"]]));

    const response = await fetch(`${base}/es/?ref=x`);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "text/html; charset=utf-8",
    );
    expect(await response.text()).toBe("<p>real key</p>");
    expectSecurityHeaders(response);
  });

  it("answers HEAD for a site-key page without a body", async () => {
    const base = await serve(new Map([["/es/", "<p>real key</p>"]]));

    const response = await fetch(`${base}/es/`, { method: "HEAD" });

    expect(response.status).toBe(200);
    expect(response.headers.get("content-length")).toBe("15");
    expect(await response.text()).toBe("");
  });

  it("answers 500 when the handler rejects, instead of an unhandled rejection", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const server = createServer(
      createRequestListener({
        handler: async () => {
          throw new Error("boom");
        },
        headers: securityHeaders,
        pages: new Map(),
      }),
    );
    servers.push(server);
    await new Promise<void>((resolve) =>
      server.listen(0, "127.0.0.1", resolve),
    );
    const { port } = server.address() as AddressInfo;

    const response = await fetch(`http://127.0.0.1:${port}/x`);

    expect(response.status).toBe(500);
    expectSecurityHeaders(response);
    expect(String(error.mock.calls[0]?.[0])).toContain("boom");
    error.mockRestore();
  });

  it("leaves other methods on a site-key page to the Astro handler", async () => {
    const base = await serve(new Map([["/es/", "<p>real key</p>"]]));

    const response = await fetch(`${base}/es/`, { method: "POST" });

    expect(response.status).toBe(201);
  });
});
