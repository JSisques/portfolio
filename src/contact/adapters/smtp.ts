import { createTransport } from "nodemailer";
import {
  composeMail,
  type ComposedMail,
  type MailAddresses,
} from "../compose.js";
import type { ContactMessage, MailPort } from "../port.js";

// ADR-0014, ADR-0037: the container image (Node target) delivers through an
// SMTP server configured with environment variables. Only the Node contact
// route imports this module, so nodemailer never reaches the Worker bundle.

export type SmtpMessage = ComposedMail;

// The part of a nodemailer transport the adapter uses, so tests inject a
// fake transport and never open a connection.
export interface SmtpTransport {
  sendMail(message: SmtpMessage): Promise<unknown>;
}

export interface SmtpEnv {
  SMTP_HOST?: string | undefined;
  SMTP_PORT?: string | undefined;
  SMTP_SECURE?: string | undefined;
  SMTP_USER?: string | undefined;
  SMTP_PASS?: string | undefined;
  CONTACT_RECIPIENT?: string | undefined;
  MAIL_FROM?: string | undefined;
}

export interface SmtpTransportOptions {
  host: string;
  port: number;
  secure: boolean;
  auth?: { user: string; pass: string };
}

export function createSmtpMailPort(
  transport: SmtpTransport,
  addresses: MailAddresses,
): MailPort {
  return {
    async send(message: ContactMessage) {
      await transport.sendMail(composeMail(message, addresses));
    },
  };
}

function missing(name: string): Error {
  return new Error(`Missing ${name} for the smtp mail adapter`);
}

// SMTP_SECURE=true is implicit TLS (default port 465); otherwise the
// connection upgrades with STARTTLS when the server offers it (default 587).
// Authentication is optional: SMTP_USER requires SMTP_PASS.
export function smtpTransportOptions(env: SmtpEnv): SmtpTransportOptions {
  if (!env.SMTP_HOST) throw missing("SMTP_HOST");
  const secure = env.SMTP_SECURE === "true";
  let port = secure ? 465 : 587;
  if (env.SMTP_PORT) {
    port = Number(env.SMTP_PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error(
        `Invalid SMTP_PORT for the smtp mail adapter: ${env.SMTP_PORT}`,
      );
    }
  }
  const options: SmtpTransportOptions = { host: env.SMTP_HOST, port, secure };
  if (env.SMTP_USER) {
    if (!env.SMTP_PASS) throw missing("SMTP_PASS");
    options.auth = { user: env.SMTP_USER, pass: env.SMTP_PASS };
  }
  return options;
}

export function createSmtpMailPortFromEnv(
  env: SmtpEnv,
  create: (options: SmtpTransportOptions) => SmtpTransport = createTransport,
): MailPort {
  if (!env.CONTACT_RECIPIENT) throw missing("CONTACT_RECIPIENT");
  if (!env.MAIL_FROM) throw missing("MAIL_FROM");
  return createSmtpMailPort(create(smtpTransportOptions(env)), {
    recipient: env.CONTACT_RECIPIENT,
    sender: env.MAIL_FROM,
  });
}
