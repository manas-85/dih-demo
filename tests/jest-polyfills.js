/**
 * Polyfills for Web API globals that MSW v2 requires at module parse time.
 * Must run as a `setupFiles` entry (before `setupFilesAfterSetup`) so the
 * globals exist before any import of MSW touches them.
 *
 * This file is intentionally .js (not .ts) so it runs without a transform.
 */

const { TextEncoder, TextDecoder } = require('util');

if (typeof globalThis.TextEncoder === 'undefined') {
  globalThis.TextEncoder = TextEncoder;
}
if (typeof globalThis.TextDecoder === 'undefined') {
  globalThis.TextDecoder = TextDecoder;
}

try {
  const undici = require('undici');
  if (typeof globalThis.Request === 'undefined') globalThis.Request = undici.Request;
  if (typeof globalThis.Response === 'undefined') globalThis.Response = undici.Response;
  if (typeof globalThis.Headers === 'undefined') globalThis.Headers = undici.Headers;
  if (typeof globalThis.fetch === 'undefined') globalThis.fetch = undici.fetch;
} catch (e) {
  // undici not available — skip
}
