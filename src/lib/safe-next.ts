/**
 * A return path from a query string or form field, accepted only when it is
 * a same-site path ("/checkout"), never an absolute or protocol-relative URL.
 *
 * Checked by resolving it the way a browser would: "/\evil.com" and
 * "/\t/evil.com" both look like paths but resolve to another host.
 */
export function safeNext(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/")) return null;
  try {
    const url = new URL(value, "http://same.site");
    if (url.origin !== "http://same.site") return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

/** "/login" plus a ?next= return path when there is one. */
export function withNext(path: string, next: string | null | undefined) {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}
