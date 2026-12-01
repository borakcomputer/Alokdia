import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Printer, Sparkles, Users } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { fallbackAcademicEvents } from "@/data/schoolData";
import { DATABASE_API } from "@/lib/database-api";
import { useLanguage } from "@/lib/language";

type AcademicEventItem = {
  id: string;
  titleBn: string;
  titleEn?: string;
  descriptionBn?: string;
  descriptionEn?: string;
  category: string;
  startDate: string;
  endDate?: string;
  academicYear?: string;
  audience?: string;
};

export const Route = createFileRoute("/academic-calendar")({
  head: () => ({ meta: [{ title: "একাডেমিক ক্যালেন্ডার | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: AcademicCalendarPage,
});

const CATEGORY_LABELS: Record<string, { bn: string; en: string; tone: string }> = {
  all: { bn: "সকল কার্যক্রম", en: "All Events", tone: "bg-primary text-primary-foreground" },
  exam: { bn: "পরীক্ষা", en: "Examinations", tone: "bg-secondary text-secondary-foreground" },
  holiday: { bn: "ছুটি", en: "Holidays", tone: "bg-amber-500 text-white" },
  event: { bn: "বিদ্যালয় অনুষ্ঠান", en: "School Events", tone: "bg-emerald-600 text-white" },
  meeting: { bn: "অভিভাবক সভা", en: "Parent Meetings", tone: "bg-blue-600 text-white" },
  "co-curricular": { bn: "সহশিক্ষা", en: "Co-curricular", tone: "bg-purple-600 text-white" },
};

function AcademicCalendarPage() {
  const { localized } = useLanguage();
  const [events, setEvents] = useState<AcademicEventItem[]>(fallbackAcademicEvents);
  const [fromDb, setFromDb] = useState(false);
  const [category, setCategory] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");

  useEffect(() => {
    fetch(`${DATABASE_API}/public/academic-events`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) {
          setEvents(data.items);
          setFromDb(true);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      if (category !== "all" && ev.category !== category) return false;
      if (monthFilter !== "all" && !ev.startDate?.startsWith(`2026-${monthFilter}`) && ev.startDate?.slice(5, 7) !== monthFilter) {
        return false;
      }
      return true;
    });
  }, [events, category, monthFilter]);

  return (
    <ContentPage
      title="একাডেমিক ক্যালেন্ডার"
      titleEn="Academic Calendar"
      intro="শিক্ষাবর্ষের পরীক্ষা, সরকারি ও বিদ্যালয় ছুটি, জাতীয় দিবস এবং অভিভাবক সভার সময়সূচি।"
      introEn="Schedule of examinations, holidays, national observances, and parent-teacher meetings."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-6">
          {!fromDb && (
            <div className="no-print rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
              <strong>{localized("নির্দেশনা:", "Note:")}</strong>{" "}
              {localized(
                "এখানে আদর্শ একাডেমিক ক্যালেন্ডারের কাঠামো দেখানো হয়েছে। এডমিন প্যানেল থেকে বিদ্যালয়ের চূড়ান্ত তারিখসমূহ যুক্ত করলে এখানে হালনাগাদ হবে।",
                "Showing standard academic calendar template. Final dates published by the school in the Admin Panel appear here.",
              )}
            </div>
          )}

          <div className="dashboard-panel no-print flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex flex-wrap gap-2">
              {Object.entries(CATEGORY_LABELS).map(([key, meta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                    category === key ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary"
                  }`}
                >
                  {localized(meta.bn, meta.en)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                aria-label={localized("মাস নির্বাচন", "Select month")}
                className="rounded-xl border bg-background px-3 py-2 text-sm"
              >
                <option value="all">{localized("সকল মাস", "All Months")}</option>
                {["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"].map((m) => (
                  <option key={m} value={m}>
                    {m} / 2026
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                <Printer className="h-4 w-4" />
                {localized("প্রিন্ট", "Print")}
              </button>
            </div>
          </div>

          <div className="print-sheet space-y-4">
            {filtered.length === 0 ? (
              <div className="dashboard-panel p-10 text-center text-muted-foreground">
                {localized("নির্বাচিত ফিল্টারে কোনো কার্যক্রম পাওয়া যায়নি।", "No events found for the selected filter.")}
              </div>
            ) : (
              filtered.map((ev) => {
                const badge = CATEGORY_LABELS[ev.category] ?? CATEGORY_LABELS["event"]!;
                return (
                  <article key={ev.id} className="dashboard-panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                    <div className="flex h-20 w-28 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary/10 px-3 text-center text-primary">
                      <CalendarDays className="h-5 w-5" />
                      <span className="mt-1 text-xs font-bold">{ev.startDate}</span>
                      {ev.endDate && ev.endDate !== ev.startDate && (
                        <span className="text-[11px] text-muted-foreground">→ {ev.endDate}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${badge.tone}`}>
                          {localized(badge.bn, badge.en)}
                        </span>
                        {ev.academicYear && (
                          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                            {ev.academicYear}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 text-xl font-bold text-foreground">
                        {localized(ev.titleBn, ev.titleEn)}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {localized(ev.descriptionBn ?? "", ev.descriptionEn)}
                      </p>
                    </div>
                    {ev.audience && (
                      <div className="flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-xs font-semibold text-foreground">
                        <Users className="h-4 w-4 text-primary" />
                        {ev.audience}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>

          <div className="dashboard-panel flex items-center gap-3 p-5 text-sm text-muted-foreground">
            <Sparkles className="h-5 w-5 shrink-0 text-secondary" />
            <p>
              {localized(
                "সরকারি নির্দেশনা ও শিক্ষা বোর্ডের বিজ্ঞপ্তি অনুযায়ী পরীক্ষার তারিখ বা ছুটি পরিবর্তিত হতে পারে। সর্বশেষ তথ্যের জন্য নোটিশ বোর্ড দেখুন।",
                "Dates are subject to government and Education Board circulars. Please check the Notice Board for updates.",
              )}
            </p>
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
