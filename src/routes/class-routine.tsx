import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock, FileSpreadsheet, Printer, User } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { CLASS_OPTIONS, DAYS_OF_WEEK, fallbackRoutines } from "@/data/schoolData";
import { DATABASE_API } from "@/lib/database-api";
import { useLanguage } from "@/lib/language";

type RoutineSlot = {
  id: string;
  academicYear?: string;
  className: string;
  section: string;
  shift?: string;
  day: string;
  period: number;
  startTime: string;
  endTime: string;
  subjectCode?: string;
  subjectName: string;
  teacherName?: string;
  room?: string;
};

type ExamItem = {
  id: string;
  titleBn: string;
  titleEn?: string;
  className: string;
  academicYear: string;
  startDate?: string;
  endDate?: string;
  schedule?: Array<{
    subjectCode?: string;
    subjectName: string;
    date: string;
    startTime: string;
    endTime: string;
    room?: string;
    instructions?: string;
  }>;
};

export const Route = createFileRoute("/class-routine")({
  head: () => ({ meta: [{ title: "ক্লাস ও পরীক্ষার রুটিন | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: ClassRoutinePage,
});

function ClassRoutinePage() {
  const { localized } = useLanguage();
  const [tab, setTab] = useState<"class" | "exam">("class");
  const [routines, setRoutines] = useState<RoutineSlot[]>(fallbackRoutines);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [fromDb, setFromDb] = useState(false);
  const [selectedClass, setSelectedClass] = useState("Class 6");
  const [selectedSection, setSelectedSection] = useState("all");

  useEffect(() => {
    fetch(`${DATABASE_API}/public/routines`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) {
          setRoutines(data.items);
          setFromDb(true);
        }
      })
      .catch(() => {});

    fetch(`${DATABASE_API}/public/exams`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) setExams(data.items);
      })
      .catch(() => {});
  }, []);

  const sections = useMemo(() => {
    const s = new Set(routines.filter((r) => r.className === selectedClass).map((r) => r.section).filter(Boolean));
    return ["all", ...Array.from(s)];
  }, [routines, selectedClass]);

  const filtered = useMemo(() => {
    return routines
      .filter((r) => r.className === selectedClass && (selectedSection === "all" || r.section === selectedSection))
      .sort((a, b) => Number(a.period) - Number(b.period));
  }, [routines, selectedClass, selectedSection]);

  return (
    <ContentPage
      title="ক্লাস ও পরীক্ষার রুটিন"
      titleEn="Class & Exam Routine"
      intro="শ্রেণি, শাখা, দিন, সময়, বিষয় ও শিক্ষক অনুযায়ী সাপ্তাহিক ক্লাস রুটিন এবং পরীক্ষার সময়সূচি।"
      introEn="Weekly class timetable and examination schedules by grade and section."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-6">
          {!fromDb && (
            <div className="no-print rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
              <strong>{localized("নমুনা রুটিন:", "Sample Routine:")}</strong>{" "}
              {localized(
                "এখানে শ্রেণিভিত্তিক রুটিনের নমুনা কাঠামো দেখানো হয়েছে। এডমিন প্যানেল থেকে প্রকৃত রুটিন প্রকাশ করলে তা সরাসরি এখানে প্রদর্শিত হবে।",
                "Showing a sample routine layout. Official class schedules published from the Admin Panel will appear here.",
              )}
            </div>
          )}

          {/* Controls */}
          <div className="dashboard-panel no-print flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex rounded-xl bg-muted p-1">
              <button
                type="button"
                onClick={() => setTab("class")}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                  tab === "class" ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
                }`}
              >
                {localized("ক্লাস রুটিন", "Class Routine")}
              </button>
              <button
                type="button"
                onClick={() => setTab("exam")}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                  tab === "exam" ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
                }`}
              >
                {localized("পরীক্ষার রুটিন", "Exam Routine")}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedSection("all");
                }}
                aria-label={localized("শ্রেণি নির্বাচন", "Select class")}
                className="rounded-xl border bg-background px-4 py-2 text-sm font-semibold"
              >
                {CLASS_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {localized(c.labelBn, c.labelEn)}
                  </option>
                ))}
              </select>

              {tab === "class" && (
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  aria-label={localized("শাখা নির্বাচন", "Select section")}
                  className="rounded-xl border bg-background px-4 py-2 text-sm font-semibold"
                >
                  <option value="all">{localized("সকল শাখা", "All Sections")}</option>
                  {sections.slice(1).map((sec) => (
                    <option key={sec} value={sec}>
                      {localized(`শাখা ${sec}`, `Section ${sec}`)}
                    </option>
                  ))}
                </select>
              )}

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

          {tab === "class" ? (
            <div className="print-sheet space-y-5">
              {DAYS_OF_WEEK.map((dayObj) => {
                const slots = filtered.filter((r) => r.day === dayObj.value);
                if (!slots.length) return null;
                return (
                  <div key={dayObj.value} className="dashboard-panel overflow-hidden p-5">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
                      <CalendarDays className="h-5 w-5" />
                      {localized(dayObj.labelBn, dayObj.labelEn)}
                    </h2>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                        <thead>
                          <tr className="border-b bg-muted/60 text-xs uppercase text-muted-foreground">
                            <th className="p-3">{localized("পিরিয়ড", "Period")}</th>
                            <th className="p-3">{localized("সময়", "Time")}</th>
                            <th className="p-3">{localized("বিষয়", "Subject")}</th>
                            <th className="p-3">{localized("শিক্ষক", "Teacher")}</th>
                            <th className="p-3">{localized("শাখা / কক্ষ", "Section / Room")}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {slots.map((slot) => (
                            <tr key={slot.id} className="hover:bg-muted/30">
                              <td className="p-3 font-bold text-primary">#{slot.period}</td>
                              <td className="p-3 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                  <Clock className="h-3.5 w-3.5 text-secondary" />
                                  {slot.startTime} – {slot.endTime}
                                </span>
                              </td>
                              <td className="p-3 font-semibold text-foreground">{slot.subjectName}</td>
                              <td className="p-3">
                                <span className="inline-flex items-center gap-1.5">
                                  <User className="h-3.5 w-3.5 text-primary" />
                                  {slot.teacherName || "—"}
                                </span>
                              </td>
                              <td className="p-3 text-muted-foreground">
                                {slot.section} {slot.room ? `(${slot.room})` : ""}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="dashboard-panel p-10 text-center text-muted-foreground">
                  {localized(
                    "এই শ্রেণি বা শাখার জন্য এখনো কোনো রুটিন যুক্ত করা হয়নি।",
                    "No class routine has been added for this grade/section yet.",
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="print-sheet space-y-5">
              {exams.filter((e) => e.className === selectedClass).length === 0 ? (
                <div className="dashboard-panel p-10 text-center">
                  <FileSpreadsheet className="mx-auto h-10 w-10 text-primary/50" />
                  <p className="mt-3 font-semibold">
                    {localized(
                      "এই শ্রেণির জন্য প্রকাশিত পরীক্ষার সময়সূচি এখনো যুক্ত করা হয়নি।",
                      "No published exam schedule found for this class yet.",
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {localized(
                      "এডমিন প্যানেল থেকে পরীক্ষার রুটিন তৈরি করলে এখানে দেখা যাবে।",
                      "Exam schedules created in the Admin Panel will appear here.",
                    )}
                  </p>
                </div>
              ) : (
                exams
                  .filter((e) => e.className === selectedClass)
                  .map((exam) => (
                    <div key={exam.id} className="dashboard-panel p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="text-xl font-bold text-primary">
                            {localized(exam.titleBn, exam.titleEn)}
                          </h2>
                          <p className="text-sm text-muted-foreground">
                            {exam.className} · {exam.academicYear} ({exam.startDate} – {exam.endDate})
                          </p>
                        </div>
                      </div>
                      {exam.schedule && exam.schedule.length > 0 ? (
                        <div className="mt-4 overflow-x-auto">
                          <table className="w-full min-w-[560px] text-left text-sm">
                            <thead>
                              <tr className="border-b bg-muted/60 text-xs uppercase text-muted-foreground">
                                <th className="p-3">{localized("তারিখ", "Date")}</th>
                                <th className="p-3">{localized("সময়", "Time")}</th>
                                <th className="p-3">{localized("বিষয়", "Subject")}</th>
                                <th className="p-3">{localized("নির্দেশনা", "Instructions")}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {exam.schedule.map((row, idx) => (
                                <tr key={idx}>
                                  <td className="p-3 font-semibold">{row.date}</td>
                                  <td className="p-3">{row.startTime} – {row.endTime}</td>
                                  <td className="p-3 font-semibold text-primary">{row.subjectName}</td>
                                  <td className="p-3 text-muted-foreground">{row.instructions || "—"}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="mt-4 text-sm text-muted-foreground">
                          {localized("বিষয়ভিত্তিক সময়সূচি শীঘ্রই প্রকাশ করা হবে।", "Subject-wise dates will be published soon.")}
                        </p>
                      )}
                    </div>
                  ))
              )}
            </div>
          )}
        </div>
      </section>
    </ContentPage>
  );
}
