/**
 * Site URL / metadata helpers for Next.js layout configuration.
 */

export const DEFAULT_SITE_URL = "http://localhost:3000";

/**
 * Safely parses an optional site URL (e.g. NEXTAUTH_URL) for Next.js metadataBase.
 * Falls back to http://localhost:3000 when unset, blank, malformed, or non-HTTP(S).
 */
export function resolveMetadataBase(rawUrl?: string | null): URL {
  const trimmed = typeof rawUrl === "string" ? rawUrl.trim() : "";
  if (!trimmed) return new URL(DEFAULT_SITE_URL);
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return new URL(DEFAULT_SITE_URL);
    }
    return parsed;
  } catch {
    return new URL(DEFAULT_SITE_URL);
  }
}
