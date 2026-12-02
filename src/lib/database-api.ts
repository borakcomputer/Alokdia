const configuredApi = import.meta.env["VITE_BACKEND_API"]?.trim();
const isLocalConfigured =
  !!configuredApi && /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(configuredApi);
const isBrowserLocal =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

export const DATABASE_API = (
  typeof window === "undefined"
    ? configuredApi && configuredApi.startsWith("http")
      ? configuredApi
      : "http://127.0.0.1:8765/api"
    : !configuredApi || (isLocalConfigured && !isBrowserLocal)
      ? "/api"
      : configuredApi
).replace(/\/+$/, "");
