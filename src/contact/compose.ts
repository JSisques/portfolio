import type { ContactMessage } from "./port.js";

export interface MailAddresses {
  recipient: string;
  sender: string;
}

export interface ComposedMail {
  to: string;
  from: string;
  subject: string;
  text: string;
  replyTo: string;
}

// ADR-0014: the message composition is shared by every adapter. The visitor
// address is the Reply-To, never the sender.
export function composeMail(
  message: ContactMessage,
  addresses: MailAddresses,
): ComposedMail {
  return {
    to: addresses.recipient,
    from: addresses.sender,
    subject: `Contact form: ${message.name}`,
    text: `Name: ${message.name}\nEmail: ${message.email}\n\n${message.message}`,
    replyTo: message.email,
  };
}
