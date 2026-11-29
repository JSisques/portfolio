// Cloudflare's public always-pass Turnstile test site key. Builds without
// PUBLIC_TURNSTILE_SITE_KEY render it; the Node server replaces it with the
// runtime TURNSTILE_SITE_KEY (ADR-0013). No imports: the Node server loads
// this file directly with Node's type stripping.
export const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";
