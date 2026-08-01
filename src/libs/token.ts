/**
 * Resolve an access token from localStorage. Handles both plain string tokens
 * and JSON-encoded objects (e.g. { "token": "eyJ...", "type": "Bearer" }).
 * When the stored value is a JSON object, it extracts the token from the
 * first matching field: "token", "access_token", or "accessToken".
 */
export function resolveToken(key: string): string | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;

  // Fast path: JWT / plain tokens typically start with "eyJ" or a non-{ char.
  if (!raw.startsWith("{")) return raw;

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      return parsed.token ?? parsed.access_token ?? parsed.accessToken ?? null;
    }
  } catch {
    // Not valid JSON — treat as a plain token string.
  }

  return raw;
}
