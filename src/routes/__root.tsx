import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Fragment, useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LanguageProvider } from "../lib/language";
import { applySchoolOverrides, syncSchoolFromDatabase } from "../lib/admin-store";
import { useScrollReveal } from "../hooks/use-scroll-reveal";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-2xl border bg-card p-8 text-center shadow-card">
        <p className="text-xs font-bold uppercase tracking-widest text-secondary">Alokdia High School</p>
        <h1 className="mt-2 text-7xl font-extrabold text-primary">404</h1>
        <h2 className="mt-4 text-xl font-bold text-foreground">পৃষ্ঠাটি পাওয়া যায়নি (Page Not Found)</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          আপনি যে পৃষ্ঠাটি খুঁজছেন তা সরানো হয়েছে অথবা ঠিকানাটি সঠিক নয়।
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            হোম পেজে ফিরুন (Go Home)
          </Link>
          <Link
            to="/sitemap"
            className="inline-flex items-center justify-center rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
          >
            সাইটম্যাপ (Sitemap)
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  const rawMessage = error instanceof Error ? error.message : String(error ?? "");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="max-w-md w-full text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-3">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          পৃষ্ঠাটি লোড হতে সমস্যা হয়েছে
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          This page didn't load properly.
        </p>

        {rawMessage && (
          <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive text-left overflow-auto max-h-36 font-mono break-words">
            <span className="font-semibold block mb-0.5">ত্রুটি বিবরণ:</span>
            {rawMessage}
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            আবার চেষ্টা করুন (Try again)
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            হোমে ফিরে যান (Go home)
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },

      { name: "author", content: "Lovable" },

      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <HeadContent />
      </head>
      <body className="font-sans antialiased text-[1.05rem] leading-relaxed">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// এডমিনে বদলানো স্কুলের তথ্য (ফোন, ইমেইল, ঠিকানা...) সাইটে বসায়
function SchoolSettingsSync({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const sync = () => {
      if (applySchoolOverrides()) setVersion((v) => v + 1);
    };
    sync();
    void syncSchoolFromDatabase()
      .then(sync)
      .catch((error) => {
        console.error("Could not load school settings from the local database:", error);
      });
    window.addEventListener("alokdia:data-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("alokdia:data-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return <Fragment key={version}>{children}</Fragment>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useScrollReveal();

  useEffect(() => {
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "light";
    try {
      window.localStorage.removeItem("school-theme");
    } catch {}
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <SchoolSettingsSync>
          <Outlet />
        </SchoolSettingsSync>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
