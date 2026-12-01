import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, GraduationCap, Layers, Printer } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { CLASS_OPTIONS, defaultSyllabus } from "@/data/schoolData";
import { useCollection } from "@/lib/admin-store";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/academic-program")({
  head: () => ({ meta: [{ title: "শিক্ষাক্রম ও সিলেবাস | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: AcademicProgramPage,
});

function AcademicProgramPage() {
  const { localized } = useLanguage();
  const syllabus = useCollection("syllabus", defaultSyllabus);
  const [selectedClass, setSelectedClass] = useState("all");

  const filtered = useMemo(() => {
    return syllabus.filter((item) => selectedClass === "all" || item.className === selectedClass);
  }, [syllabus, selectedClass]);

  const streams = [
    {
      titleBn: "নিম্ন মাধ্যমিক (৬ষ্ঠ – ৮ম শ্রেণি)",
      titleEn: "Junior Secondary (Class 6 – 8)",
      descBn: "বাংলা, ইংরেজি, গণিত, বিজ্ঞান, বাংলাদেশ ও বিশ্বপরিচয়, তথ্য ও যোগাযোগ প্রযুক্তি, ধর্ম ও নৈতিক শিক্ষা এবং সহশিক্ষা কার্যক্রম।",
      descEn: "Core foundation in Bangla, English, Mathematics, Science, Bangladesh & Global Studies, ICT, Religion, and co-curricular learning.",
    },
    {
      titleBn: "মাধ্যমিক বিজ্ঞান বিভাগ (৯ম – ১০ম শ্রেণি)",
      titleEn: "Secondary Science Group (Class 9 – 10)",
      descBn: "পদার্থবিজ্ঞান, রসায়ন, জীববিজ্ঞান ও উচ্চতর গণিতসহ ব্যবহারিক বিজ্ঞানাগার চর্চা ও এসএসসি বোর্ড পরীক্ষা প্রস্তুতি।",
      descEn: "Physics, Chemistry, Biology, and Higher Mathematics with practical laboratory sessions and SSC Board preparation.",
    },
    {
      titleBn: "মানবিক ও ব্যবসায় শিক্ষা বিভাগ (৯ম – ১০ম শ্রেণি)",
      titleEn: "Humanities & Business Studies (Class 9 – 10)",
      descBn: "ইতিহাস, ভূগোল, পৌরনীতি ও অর্থনীতি অথবা হিসাববিজ্ঞান, ফিন্যান্স ও ব্যবসায় উদ্যোগ বিষয়ে পাঠদান।",
      descEn: "History, Geography, Civics & Economics, or Accounting, Finance & Business Entrepreneurship.",
    },
  ];

  return (
    <ContentPage
      title="শিক্ষাক্রম ও সিলেবাস"
      titleEn="Academic Program & Syllabus"
      intro="ঢাকা শিক্ষা বোর্ড ও জাতীয় শিক্ষাক্রম (NCTB) অনুযায়ী আলোকদিয়া উচ্চ বিদ্যালয়ের শ্রেণি ও বিষয়ভিত্তিক পাঠ্যক্রম।"
      introEn="Grade and subject-wise curriculum aligned with Dhaka Education Board and NCTB."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="grid gap-6 md:grid-cols-3">
            {streams.map((s) => (
              <article key={s.titleEn} className="dashboard-panel dashboard-panel-accent p-6">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <GraduationCap className="h-6 w-6" />
                </span>
                <h2 className="mt-4 text-xl font-bold text-foreground">{localized(s.titleBn, s.titleEn)}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{localized(s.descBn, s.descEn)}</p>
              </article>
            ))}
          </div>

          <div className="dashboard-panel print-sheet p-6">
            <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="flex items-center gap-2 text-2xl font-bold text-primary">
                  <BookOpen className="h-6 w-6" />
                  {localized("বিষয়ভিত্তিক সিলেবাস ও নম্বর বণ্টন", "Subject-wise Syllabus & Marks Distribution")}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {localized("শ্রেণি নির্বাচন করে পাঠ্যসূচি দেখুন অথবা প্রিন্ট করুন।", "Filter by class to view syllabus details or print.")}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="rounded-xl border bg-background px-4 py-2 text-sm font-semibold"
                >
                  <option value="all">{localized("সকল শ্রেণি", "All Classes")}</option>
                  {CLASS_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {localized(c.labelBn, c.labelEn)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                >
                  <Printer className="h-4 w-4" />
                  {localized("প্রিন্ট / PDF", "Print / PDF")}
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {filtered.map((item) => (
                <article key={item.id} className="rounded-2xl border bg-background p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold text-primary">
                      {item.className} {item.group && item.group !== "General" ? `· ${item.group}` : ""}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                      <Layers className="h-3.5 w-3.5" /> Code: {item.subjectCode}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold">{localized(item.subjectBn, item.subjectEn)}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{localized(item.topicsBn, item.topicsEn)}</p>
                  <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs font-semibold text-foreground">
                    {item.marksDistribution}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
