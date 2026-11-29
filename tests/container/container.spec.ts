import { expect, test, type APIResponse } from "@playwright/test";
import { securityHeaders } from "../../src/security/headers.js";

// ADR-0013: the image runs the complete site. The container is started with
// MAIL_ADAPTER=smtp and no TURNSTILE_SECRET_KEY, so no request below reaches
// Turnstile or an SMTP server (docs/container.md, "Test the image").
const siteKey = process.env.CONTAINER_TURNSTILE_SITE_KEY;

function expectSecurityHeaders(response: APIResponse) {
  const headers = response.headers();
  for (const [name, value] of Object.entries(securityHeaders)) {
    expect(headers[name.toLowerCase()], name).toBe(value);
  }
}

for (const path of ["/es/", "/en/"]) {
  test(`${path} is served with every security header (ADR-0033)`, async ({
    request,
  }) => {
    const response = await request.get(path);

    expect(response.status()).toBe(200);
    expectSecurityHeaders(response);
  });

  test(`${path} renders the runtime Turnstile site key`, async ({
    request,
  }) => {
    expect(siteKey, "CONTAINER_TURNSTILE_SITE_KEY").toBeTruthy();
    const html = await (await request.get(path)).text();

    expect(html).toContain(`data-sitekey="${siteKey}"`);
  });
}

test("static assets carry the security headers", async ({ request }) => {
  const response = await request.get("/personal/cv-es.pdf");

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/pdf");
  expectSecurityHeaders(response);
});

test("the contact endpoint answers an invalid submission with the security headers", async ({
  request,
}) => {
  const response = await request.post("/api/contact", {
    multipart: { name: "Ada", email: "not-an-address", message: "" },
  });

  expect(response.status()).toBe(400);
  expect(await response.json()).toEqual({
    status: "invalid",
    fields: ["email", "message"],
  });
  expect(response.headers()["cache-control"]).toBe("no-store");
  expectSecurityHeaders(response);
});

test("the contact endpoint rejects a valid submission without a token as spam", async ({
  request,
}) => {
  const response = await request.post("/api/contact", {
    multipart: { name: "Ada", email: "ada@example.com", message: "Hi" },
  });

  expect(response.status()).toBe(403);
  expect(await response.json()).toEqual({ status: "spam" });
});

test("the contact endpoint answers a missing Turnstile secret as a delivery error", async ({
  request,
}) => {
  const response = await request.post("/api/contact", {
    multipart: {
      name: "Ada",
      email: "ada@example.com",
      message: "Hi",
      "cf-turnstile-response": "token",
    },
  });

  expect(response.status()).toBe(502);
  expect(await response.json()).toEqual({ status: "error" });
});
