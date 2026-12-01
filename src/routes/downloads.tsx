import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, Download, FileText } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { defaultDownloads } from "@/data/schoolData";
import type { DownloadItem } from "@/data/types";
import { useCollection } from "@/lib/admin-store";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/downloads")({
  head: () => ({ meta: [{ title: "ডাউনলোড কেন্দ্র | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: DownloadsPage,
});

function DownloadsPage() {
  const { localized } = useLanguage();
  const items = useCollection<DownloadItem>("downloads", defaultDownloads);
  const [category, setCategory] = useState("all");

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))],
    [items],
  );

  const filtered = useMemo(
    () => items.filter((i) => category === "all" || i.category === category),
    [items, category],
  );

  return (
    <ContentPage
      title="ডাউনলোড কেন্দ্র"
      titleEn="Download Center"
      intro="ভর্তি ফরম, ক্লাস রুটিন, সিলেবাস, একাডেমিক ক্যালেন্ডার এবং প্রিন্টযোগ্য নির্দেশিকাসমূহ।"
      introEn="Admission forms, class routines, syllabus, academic calendar, and printable guides."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  category === cat ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"
                }`}
              >
                {cat === "all" ? localized("সকল ফাইল", "All Downloads") : cat}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((item) => {
              const isExternal = item.fileUrl.startsWith("http");
              return (
                <article key={item.id} className="dashboard-panel flex items-start gap-4 p-6">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <FileText className="h-6 w-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-secondary/10 px-2.5 py-0.5 text-xs font-bold text-secondary">
                        {localized(item.category, item.categoryEn)}
                      </span>
                      {item.updatedAt && (
                        <span className="text-xs text-muted-foreground">{item.updatedAt}</span>
                      )}
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-foreground">
                      {localized(item.title, item.titleEn)}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {localized(item.description, item.descriptionEn)}
                    </p>
                    <a
                      href={item.fileUrl || "/"}
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noreferrer" : undefined}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {localized("দেখুন / ডাউনলোড করুন", "Open / Download")}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
