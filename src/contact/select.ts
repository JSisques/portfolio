import { createCloudflareMailPort } from "./adapters/cloudflare.js";
import type { SendEmailBinding } from "./adapters/cloudflare.js";
import { createLogMailPort } from "./adapters/log.js";
import type { MailPort } from "./port.js";

export interface MailAdapterEnv {
  MAIL_ADAPTER?: string;
  SEND_EMAIL?: SendEmailBinding;
  CONTACT_RECIPIENT?: string;
  MAIL_FROM?: string;
}

// Adapters only some build targets can load. The Node target provides `smtp`
// (ADR-0014); the Worker bundle never imports it.
export interface TargetMailAdapters<Env> {
  smtp?: (env: Env) => MailPort;
}

export function selectMailAdapter<Env extends MailAdapterEnv>(
  env: Env,
  adapters: TargetMailAdapters<Env> = {},
): MailPort {
  if (env.MAIL_ADAPTER === "cloudflare") {
    if (!env.SEND_EMAIL) {
      throw new Error(
        "Missing SEND_EMAIL binding for the cloudflare mail adapter",
      );
    }
    if (!env.CONTACT_RECIPIENT) {
      throw new Error(
        "Missing CONTACT_RECIPIENT for the cloudflare mail adapter",
      );
    }
    if (!env.MAIL_FROM) {
      throw new Error("Missing MAIL_FROM for the cloudflare mail adapter");
    }
    return createCloudflareMailPort(env.SEND_EMAIL, {
      recipient: env.CONTACT_RECIPIENT,
      sender: env.MAIL_FROM,
    });
  }
  if (env.MAIL_ADAPTER === "smtp") {
    if (!adapters.smtp) {
      throw new Error(
        "The smtp mail adapter is not available on this build target",
      );
    }
    return adapters.smtp(env);
  }
  // "log", unset, and unknown values fall back to log-only so a preview or a
  // misconfigured environment never sends mail (ADR-0021).
  return createLogMailPort();
}
