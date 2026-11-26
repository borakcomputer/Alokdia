const configuredApi = import.meta.env["VITE_BACKEND_API"]?.trim();

export const DATABASE_API = (
  typeof window === "undefined"
    ? configuredApi && configuredApi.startsWith("http")
      ? configuredApi
      : "http://127.0.0.1:8765/api"
    : configuredApi || "/api"
).replace(/\/+$/, "");

