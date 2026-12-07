import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Award, CheckCircle2, FileSpreadsheet, Printer, Search, XCircle } from "lucide-react";
import { ResultsChart } from "@/components/sections/ResultsChart";
import { ContentPage } from "@/components/shared/ContentPage";
import { CLASS_OPTIONS } from "@/data/schoolData";
import { defaultResultRows } from "@/data/serializable";
import { SCHOOL } from "@/data/site";
import type { ResultPoint } from "@/data/types";
import { useCollection } from "@/lib/admin-store";
import { DATABASE_API } from "@/lib/database-api";
import { useLanguage } from "@/lib/language";

type SubjectMark = {
  subjectCode: string;
  subjectName: string;
  written: number;
  mcq: number;
  practical: number;
  continuous: number;
  total: number;
  fullMarks: number;
  grade: string;
  gpa: number;
};

type PublishedMarksheet = {
  id: string;
  examId: string;
  examTitle: string;
  academicYear: string;
  className: string;
  section: string;
  studentId: string;
  studentNameBn: string;
  studentNameEn?: string;
  roll: string;
  totalObtained: number;
  totalFullMarks: number;
  percentage: number;
  gpa: number;
  overallGrade: string;
  meritPosition: number | null;
  passed: boolean;
  subjects: SubjectMark[];
};

export const Route = createFileRoute("/results")({
  head: () => ({ meta: [{ title: "পরীক্ষার ফলাফল ও মার্কশিট | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: ResultsPage,
});

function ResultsPage() {
  const rows = useCollection("results", defaultResultRows);
  const { language, localized } = useLanguage();
  const results: Record<string, ResultPoint[]> = {};

  rows.forEach((row) => {
    const exam = language === "en" && row.examEn?.trim() ? row.examEn : row.exam;
    (results[exam] ??= []).push({ year: row.year, percent: Number(row.percent) });
  });

  const [exams, setExams] = useState<Array<{ id: string; titleBn: string; titleEn?: string; className: string; academicYear: string }>>([]);
  const [studentId, setStudentId] = useState("");
  const [className, setClassName] = useState("");
  const [roll, setRoll] = useState("");
  const [examId, setExamId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [foundResults, setFoundResults] = useState<PublishedMarksheet[]>([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    fetch(`${DATABASE_API}/public/exams`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) setExams(data.items);
      })
      .catch(() => {});
  }, []);

  async function lookupResult(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const params = new URLSearchParams();
      if (studentId.trim()) params.set("studentId", studentId.trim());
      if (className) params.set("className", className);
      if (roll.trim()) params.set("roll", roll.trim());
      if (examId) params.set("examId", examId);
      const res = await fetch(`${DATABASE_API}/public/results/lookup?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ফলাফল অনুসন্ধান করা যায়নি।");
      setFoundResults(data.items ?? []);
    } catch (err) {
      setFoundResults([]);
      setError(err instanceof Error ? err.message : "ফলাফল অনুসন্ধান করা যায়নি।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ContentPage
      title="পরীক্ষার ফলাফল ও মার্কশিট"
      titleEn="Exam Results & Marksheet"
      intro="সামগ্রিক ফলাফলের পরিসংখ্যানের পাশাপাশি প্রকাশিত ব্যক্তিগত ফলাফল ও মার্কশিট অনুসন্ধান করুন।"
      introEn="Explore overall result statistics and search published individual student marksheets."
    >
      <div className="no-print">
        <ResultsChart results={results} />
      </div>

      <section className="dashboard-surface border-t px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="no-print">
            <p className="text-sm font-bold uppercase tracking-wider text-secondary">
              {localized("ব্যক্তিগত ফলাফল অনুসন্ধান", "Individual Result Lookup")}
            </p>
            <h2 className="mt-1 text-3xl font-bold text-primary">
              {localized("শিক্ষার্থীর নম্বরপত্র (Marksheet)", "Student Marksheet Search")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {localized(
                "কেবলমাত্র বিদ্যালয় কর্তৃপক্ষ কর্তৃক প্রকাশিত ফলাফল এখানে দেখা যাবে। Student ID অথবা শ্রেণি ও রোল নম্বর দিয়ে খুঁজুন।",
                "Only results officially published by the school appear here. Search using Student ID or Class + Roll.",
              )}
            </p>
          </div>

          <form onSubmit={lookupResult} className="dashboard-panel no-print grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
            <label className="text-sm font-semibold">
              {localized("Student ID (যদি জানা থাকে)", "Student ID (Optional)")}
              <input
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="STU-2026-0001"
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm font-semibold">
              {localized("শ্রেণি", "Class")}
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm"
              >
                <option value="">{localized("নির্বাচন করুন", "Select Class")}</option>
                {CLASS_OPTIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {localized(c.labelBn, c.labelEn)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              {localized("রোল নম্বর", "Roll Number")}
              <input
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                placeholder="e.g. 1"
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm font-semibold">
              {localized("পরীক্ষা (ঐচ্ছিক)", "Exam (Optional)")}
              <select
                value={examId}
                onChange={(e) => setExamId(e.target.value)}
                className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm"
              >
                <option value="">{localized("সকল প্রকাশিত পরীক্ষা", "All Published Exams")}</option>
                {exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {localized(ex.titleBn, ex.titleEn)} ({ex.academicYear})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
            >
              <Search className="h-4 w-4" />
              {loading ? localized("খুঁজছে...", "Searching...") : localized("ফলাফল দেখুন", "Search Result")}
            </button>
          </form>

          {error && (
            <p role="alert" className="no-print rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
              {error}
            </p>
          )}

          {searched && !loading && !error && foundResults.length === 0 && (
            <div className="dashboard-panel no-print p-8 text-center text-muted-foreground">
              <FileSpreadsheet className="mx-auto h-10 w-10 text-primary/40" />
              <p className="mt-3 font-semibold">
                {localized("প্রদত্ত তথ্যে কোনো প্রকাশিত ফলাফল পাওয়া যায়নি।", "No published result found for the given details.")}
              </p>
            </div>
          )}

          {foundResults.map((sheet) => (
            <article key={sheet.id} className="dashboard-panel dashboard-panel-accent print-sheet p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-secondary">
                    {localized(SCHOOL.nameBn, SCHOOL.nameEn)} · EIIN {SCHOOL.eiin}
                  </p>
                  <h3 className="mt-1 text-2xl font-extrabold text-primary">{sheet.examTitle}</h3>
                  <p className="text-sm text-muted-foreground">
                    {sheet.className} {sheet.section ? `· ${sheet.section}` : ""} · {sheet.academicYear}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold ${
                      sheet.passed ? "bg-emerald-500/15 text-emerald-700" : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    {sheet.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                    {sheet.passed ? localized("উত্তীর্ণ (Passed)", "Passed") : localized("অকৃতকার্য (Failed)", "Failed")}
                  </span>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                  >
                    <Printer className="h-4 w-4" />
                    {localized("মার্কশিট প্রিন্ট", "Print Marksheet")}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-4 text-sm sm:grid-cols-4 sm:gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">{localized("শিক্ষার্থীর নাম", "Student Name")}</p>
                  <p className="font-bold">{localized(sheet.studentNameBn, sheet.studentNameEn)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Student ID / Roll</p>
                  <p className="font-bold">
                    {sheet.studentId} (Roll: {sheet.roll || "—"})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{localized("মোট নম্বর", "Total Marks")}</p>
                  <p className="font-bold">
                    {sheet.totalObtained} / {sheet.totalFullMarks} ({sheet.percentage}%)
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{localized("গ্রেড ও জিপিএ", "Grade & GPA")}</p>
                  <p className="flex items-center gap-1.5 font-extrabold text-primary">
                    <Award className="h-4 w-4 text-secondary" />
                    {sheet.overallGrade} · GPA {sheet.gpa}
                    {sheet.meritPosition ? ` (#${sheet.meritPosition})` : ""}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b bg-muted/60 text-xs uppercase text-muted-foreground">
                      <th className="p-3">{localized("কোড", "Code")}</th>
                      <th className="p-3">{localized("বিষয়", "Subject")}</th>
                      <th className="p-3">{localized("লিখিত", "Written")}</th>
                      <th className="p-3">MCQ</th>
                      <th className="p-3">{localized("ব্যবহারিক", "Practical")}</th>
                      <th className="p-3">{localized("মোট", "Total")}</th>
                      <th className="p-3">{localized("গ্রেড", "Grade")}</th>
                      <th className="p-3">GPA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {sheet.subjects.map((sub, i) => (
                      <tr key={i}>
                        <td className="p-3 font-mono text-xs text-muted-foreground">{sub.subjectCode}</td>
                        <td className="p-3 font-semibold">{sub.subjectName}</td>
                        <td className="p-3">{sub.written}</td>
                        <td className="p-3">{sub.mcq}</td>
                        <td className="p-3">{sub.practical}</td>
                        <td className="p-3 font-bold">
                          {sub.total}/{sub.fullMarks}
                        </td>
                        <td className="p-3 font-bold text-primary">{sub.grade}</td>
                        <td className="p-3 font-semibold">{sub.gpa.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      </section>
    </ContentPage>
  );
}
