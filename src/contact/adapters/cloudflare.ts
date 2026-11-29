import { composeMail, type MailAddresses } from "../compose.js";
import type { ContactMessage, MailPort } from "../port.js";

// Structural shape of the Cloudflare `send_email` binding's structured
// send() (Email Service Workers API), so tests inject a fake binding
// without a cloudflare:* import.
export interface SendEmailBinding {
  send(message: {
    to: string;
    from: string;
    subject: string;
    text: string;
    replyTo: string;
  }): Promise<unknown>;
}

export type CloudflareMailConfig = MailAddresses;

export function createCloudflareMailPort(
  binding: SendEmailBinding,
  config: CloudflareMailConfig,
): MailPort {
  return {
    async send(message: ContactMessage) {
      await binding.send(composeMail(message, config));
    },
  };
}
