import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, FileText, Search } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { useCollection } from "@/lib/admin-store";
import { notices as defaultNotices } from "@/data/notices";
import type { Notice } from "@/data/types";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/notices")({
  head: () => ({ meta: [{ title: "সকল নোটিশ | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: NoticesPage,
});

function inferNoticeCategory(title: string): string {
  const s = title.toLowerCase();
  if (s.includes("ভর্তি") || s.includes("admission")) return "ভর্তি";
  if (s.includes("পরীক্ষা") || s.includes("এসএসসি") || s.includes("exam") || s.includes("ssc")) return "পরীক্ষা";
  if (s.includes("বন্ধ") || s.includes("ছুটি") || s.includes("পূজা") || s.includes("ঈদ")) return "ছুটি";
  return "সাধারণ";
}

function NoticesPage() {
  const notices = useCollection<Notice>("notices", defaultNotices);
  const { t, localized } = useLanguage();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("সব");

  const categories = ["সব", "ভর্তি", "পরীক্ষা", "ছুটি", "সাধারণ"];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notices.filter((n) => {
      const cat = inferNoticeCategory(`${n.title} ${n.titleEn ?? ""}`);
      if (category !== "সব" && cat !== category) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        (n.titleEn ?? "").toLowerCase().includes(q) ||
        n.month.toLowerCase().includes(q)
      );
    });
  }, [notices, search, category]);

  return (
    <ContentPage
      title="সকল নোটিশ"
      titleEn="All Notices"
      intro="বিদ্যালয়ের প্রকাশিত নোটিশ ও বিজ্ঞপ্তিগুলো অনুসন্ধান ও বিভাগ অনুযায়ী দেখুন।"
      introEn="Search and filter official school notices by category."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="dashboard-panel flex flex-wrap items-center justify-between gap-4 p-5">
            <label className="relative w-full min-w-0 sm:min-w-[240px] sm:flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={localized("নোটিশ খুঁজুন...", "Search notices...")}
                className="w-full rounded-xl border bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                    category === cat ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary"
                  }`}
                >
                  {t(cat)}
                </button>
              ))}
            </div>
          </div>

          {filtered.length ? (
            <ul className="grid gap-4 md:grid-cols-2">
              {filtered.map((notice) => {
                const cat = inferNoticeCategory(`${notice.title} ${notice.titleEn ?? ""}`);
                return (
                  <li key={notice.id}>
                    <Link
                      to="/notices/$id"
                      params={{ id: String(notice.id) }}
                      className="dashboard-panel group flex h-full items-center gap-4 p-5 hover:border-primary"
                    >
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <FileText className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="mb-1 inline-block rounded-full bg-secondary/10 px-2.5 py-0.5 text-[11px] font-bold text-secondary">
                          {t(cat)}
                        </span>
                        <span className="block font-bold group-hover:text-primary">
                          {localized(notice.title, notice.titleEn)}
                        </span>
                        <span className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                          <CalendarDays className="h-4 w-4" aria-hidden="true" />
                          {t(notice.day)} {t(notice.month)}
                        </span>
                      </span>
                      <ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="dashboard-panel p-8 text-center text-muted-foreground">
              {t("এখন কোনো নোটিশ প্রকাশিত নেই।")}
            </p>
          )}
        </div>
      </section>
    </ContentPage>
  );
}
