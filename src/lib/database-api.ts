const configuredApi = import.meta.env["VITE_BACKEND_API"]?.trim();

export function normalizeApiBase(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (!trimmed) return "/api";
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const cleanPath = parsed.pathname.replace(/\/+$/, "");
      if (!cleanPath || cleanPath === "/") {
        parsed.pathname = "/api";
      } else {
        parsed.pathname = cleanPath;
      }
      return parsed.toString().replace(/\/+$/, "");
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

const isLocalConfigured =
  !!configuredApi && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(configuredApi);
const isBrowserLocal =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

export const DATABASE_API = (
  typeof window === "undefined"
    ? configuredApi && configuredApi.startsWith("http")
      ? normalizeApiBase(configuredApi)
      : "http://127.0.0.1:5000/api"
    : isBrowserLocal || !configuredApi || (isLocalConfigured && !isBrowserLocal)
      ? "/api"
      : normalizeApiBase(configuredApi)
).replace(/\/+$/, "");

const AUTH_TOKEN_KEY = "alokdia:auth_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || window.sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
      window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browser contexts
  }
}

export const AUTH_EXPIRED_EVENT = "alokdia:auth-expired";

export function notifyAuthExpired(message?: string): void {
  setAuthToken(null);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT, { detail: message }));
  }
}

export function getAuthHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  const token = getAuthToken();
  if (token) {
    headers["authorization"] = `Bearer ${token}`;
  }
  return headers;
}
