/**
 * A return path from a query string or form field, accepted only when it is
 * a same-site path ("/checkout"), never an absolute or protocol-relative URL.
 */
export function safeNext(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;
  return value;
}

/** "/login" plus a ?next= return path when there is one. */
export function withNext(path: string, next: string | null | undefined) {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}
