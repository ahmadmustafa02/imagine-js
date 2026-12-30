import { ImagineError } from "./errors.js";

/**
 * Parses a URL the SDK is about to send secrets or file bytes to.
 *
 * HTTPS is required so an API key or an uploaded file is never sent in
 * plaintext. Plain HTTP is allowed only for a loopback host, which keeps
 * local development and local test servers working without weakening the
 * rule for a real network address. Embedded credentials are refused: they
 * can disguise the real host and would be sent with the request.
 *
 * The rejected value is never included in the error. A base URL may contain
 * credentials and an upload URL is signed, so echoing either could leak it
 * into logs.
 */
export function parseSecureURL(value: string, label: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new ImagineError(`${label} must be a valid https:// URL (http:// is allowed only for localhost).`);
  }

  if (url.username || url.password) {
    throw new ImagineError(`${label} must not contain a username or password.`);
  }
  if (url.protocol === "https:") return url;
  if (url.protocol === "http:" && isLoopback(url.hostname)) return url;
  throw new ImagineError(`${label} must use https:// (http:// is allowed only for localhost).`);
}

function isLoopback(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[(.*)\]$/, "$1");
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "::1" ||
    /^127(?:\.\d{1,3}){3}$/.test(host)
  );
}
