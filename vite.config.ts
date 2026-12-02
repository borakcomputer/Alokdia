// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import http from "node:http";
import { loadEnv } from "vite";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

if (!process.env["NITRO_PRESET"]) {
  process.env["NITRO_PRESET"] = process.env["VERCEL"] ? "vercel" : "node-server";
}

function resolveProxyTarget(): { hostname: string; port: number } {
  const env = loadEnv(process.env["NODE_ENV"] ?? "development", process.cwd(), "");
  const backendApi = env["VITE_BACKEND_API"]?.trim() || process.env["VITE_BACKEND_API"]?.trim();
  if (backendApi) {
    try {
      const parsed = new URL(backendApi);
      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
        return {
          hostname: "127.0.0.1",
          port: parsed.port ? Number(parsed.port) : 5000,
        };
      }
    } catch {
      // Fallback to default port below
    }
  }
  const fallbackPort = Number(env["DB_API_PORT"] ?? process.env["DB_API_PORT"] ?? 5000);
  return { hostname: "127.0.0.1", port: Number.isFinite(fallbackPort) ? fallbackPort : 5000 };
}

function apiProxyPlugin() {
  const target = resolveProxyTarget();
  return {
    name: "api-backend-proxy",
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        if (!req.url?.startsWith("/api")) return next();
        const options = {
          hostname: target.hostname,
          port: target.port,
          path: req.url,
          method: req.method,
          headers: { ...req.headers, host: `${target.hostname}:${target.port}` },
        };
        const proxyReq = http.request(options, (proxyRes) => {
          res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
          proxyRes.pipe(res, { end: true });
        });
        proxyReq.on("error", () => {
          if (!res.headersSent) {
            res.writeHead(502, { "Content-Type": "application/json" });
            res.end(
              JSON.stringify({
                error: `Backend server is not reachable on port ${target.port}. Make sure the backend server is running.`,
              }),
            );
          }
        });
        req.pipe(proxyReq, { end: true });
      });
    },
  };
}

export default defineConfig({
  plugins: [apiProxyPlugin()],
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});

