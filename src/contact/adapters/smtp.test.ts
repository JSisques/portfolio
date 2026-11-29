import { describe, expect, it } from "vitest";
import {
  createSmtpMailPort,
  createSmtpMailPortFromEnv,
  smtpTransportOptions,
  type SmtpEnv,
  type SmtpMessage,
  type SmtpTransport,
} from "./smtp.js";

const submission = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  message: "Hello there",
};

function fakeTransport(error?: unknown) {
  const sent: SmtpMessage[] = [];
  const transport: SmtpTransport = {
    sendMail: async (message) => {
      sent.push(message);
      if (error !== undefined) throw error;
    },
  };
  return { sent, transport };
}

const env: SmtpEnv = {
  SMTP_HOST: "smtp.example.com",
  CONTACT_RECIPIENT: "owner@example.com",
  MAIL_FROM: "contact@example.com",
};

function captureError(fn: () => void): Error {
  try {
    fn();
  } catch (error) {
    if (error instanceof Error) return error;
  }
  throw new Error("expected the function to throw an Error");
}

describe("createSmtpMailPort", () => {
  it("sends to the configured recipient with the visitor address as reply-to", async () => {
    const { sent, transport } = fakeTransport();
    const port = createSmtpMailPort(transport, {
      recipient: "owner@example.com",
      sender: "contact@example.com",
    });

    await port.send(submission);

    expect(sent).toEqual([
      {
        to: "owner@example.com",
        from: "contact@example.com",
        subject: "Contact form: Ada Lovelace",
        text: "Name: Ada Lovelace\nEmail: ada@example.com\n\nHello there",
        replyTo: "ada@example.com",
      },
    ]);
  });

  it("propagates a transport failure so the handler can report 502", async () => {
    const { transport } = fakeTransport(new Error("ECONNREFUSED"));
    const port = createSmtpMailPort(transport, {
      recipient: "owner@example.com",
      sender: "contact@example.com",
    });

    await expect(port.send(submission)).rejects.toThrow("ECONNREFUSED");
  });
});

describe("smtpTransportOptions", () => {
  it("defaults to port 587 with STARTTLS and no authentication", () => {
    expect(smtpTransportOptions(env)).toEqual({
      host: "smtp.example.com",
      port: 587,
      secure: false,
    });
  });

  it("uses implicit TLS on port 465 when SMTP_SECURE is true", () => {
    expect(smtpTransportOptions({ ...env, SMTP_SECURE: "true" })).toEqual({
      host: "smtp.example.com",
      port: 465,
      secure: true,
    });
  });

  it("uses SMTP_PORT and the SMTP_USER and SMTP_PASS credentials", () => {
    expect(
      smtpTransportOptions({
        ...env,
        SMTP_PORT: "2525",
        SMTP_USER: "user",
        SMTP_PASS: "pass",
      }),
    ).toEqual({
      host: "smtp.example.com",
      port: 2525,
      secure: false,
      auth: { user: "user", pass: "pass" },
    });
  });

  it("throws naming the missing SMTP_HOST", () => {
    const withoutHost = { ...env };
    delete withoutHost.SMTP_HOST;
    expect(captureError(() => smtpTransportOptions(withoutHost)).message).toBe(
      "Missing SMTP_HOST for the smtp mail adapter",
    );
  });

  it("throws on an SMTP_PORT that is not a port number", () => {
    expect(
      captureError(() => smtpTransportOptions({ ...env, SMTP_PORT: "smtp" }))
        .message,
    ).toBe("Invalid SMTP_PORT for the smtp mail adapter: smtp");
  });

  it("throws when SMTP_USER is set without SMTP_PASS", () => {
    expect(
      captureError(() => smtpTransportOptions({ ...env, SMTP_USER: "user" }))
        .message,
    ).toBe("Missing SMTP_PASS for the smtp mail adapter");
  });
});

describe("createSmtpMailPortFromEnv", () => {
  it("creates the transport from the environment and sends through it", async () => {
    const { sent, transport } = fakeTransport();
    const created: unknown[] = [];
    const port = createSmtpMailPortFromEnv(env, (options) => {
      created.push(options);
      return transport;
    });

    await port.send(submission);

    expect(created).toEqual([
      { host: "smtp.example.com", port: 587, secure: false },
    ]);
    expect(sent[0]).toMatchObject({
      to: "owner@example.com",
      from: "contact@example.com",
    });
  });

  it.each(["CONTACT_RECIPIENT", "MAIL_FROM"] as const)(
    "throws naming the missing %s",
    (name) => {
      const rest = { ...env };
      delete rest[name];
      expect(
        captureError(() =>
          createSmtpMailPortFromEnv(rest, () => fakeTransport().transport),
        ).message,
      ).toBe(`Missing ${name} for the smtp mail adapter`);
    },
  );
});
