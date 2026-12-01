import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Briefcase, Calendar, GraduationCap, ShieldCheck, User } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { fallbackTeachers, type PublicTeacher } from "@/data/schoolData";
import { DATABASE_API } from "@/lib/database-api";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/teachers/$id")({
  head: () => ({ meta: [{ title: "শিক্ষক প্রোফাইল | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: TeacherDetailPage,
});

function TeacherDetailPage() {
  const { id } = Route.useParams();
  const { localized } = useLanguage();
  const [teacher, setTeacher] = useState<PublicTeacher | null>(
    () => fallbackTeachers.find((t) => t.id === id) ?? null,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${DATABASE_API}/public/teachers`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list: PublicTeacher[] = data?.items ?? [];
        const match = list.find((t) => t.id === id || t.teacherId === id);
        if (match) setTeacher(match);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <ContentPage
      title={teacher ? localized(teacher.nameBn, teacher.nameEn) : "শিক্ষক প্রোফাইল"}
      titleEn={teacher ? teacher.nameEn || teacher.nameBn : "Teacher Profile"}
      intro={teacher ? localized(teacher.designation, teacher.designationEn) : ""}
      introEn={teacher ? teacher.designationEn || teacher.designation : ""}
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-6">
          <Link
            to="/teachers"
            className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {localized("সকল শিক্ষক ডিরেক্টরিতে ফিরুন", "Back to Teachers Directory")}
          </Link>

          {!teacher && !loading ? (
            <div className="dashboard-panel p-10 text-center">
              <p className="font-semibold">
                {localized("এই প্রোফাইলটি খুঁজে পাওয়া যায়নি।", "Teacher profile not found.")}
              </p>
            </div>
          ) : teacher ? (
            <article className="dashboard-panel dashboard-panel-accent p-6 sm:p-10">
              <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                <div className="grid h-32 w-32 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-primary/20 bg-muted shadow-card">
                  {teacher.photo ? (
                    <img
                      src={teacher.photo}
                      alt={localized(teacher.nameBn, teacher.nameEn)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-14 w-14 text-primary/60" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                      {localized(teacher.designation, teacher.designationEn)}
                    </span>
                    <span className="rounded-full bg-secondary/10 px-3 py-1 text-xs font-bold text-secondary">
                      {localized(teacher.department, teacher.departmentEn)}
                    </span>
                  </div>
                  <h2 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
                    {localized(teacher.nameBn, teacher.nameEn)}
                  </h2>
                  {teacher.teacherId && (
                    <p className="mt-1 text-xs font-medium text-muted-foreground">
                      ID: {teacher.teacherId}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border bg-muted/40 p-4">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase text-secondary">
                    <BookOpen className="h-4 w-4" />
                    {localized("পাঠদানের বিষয়", "Subject / Area")}
                  </p>
                  <p className="mt-1 font-semibold">{teacher.subject || "—"}</p>
                </div>
                <div className="rounded-xl border bg-muted/40 p-4">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase text-secondary">
                    <GraduationCap className="h-4 w-4" />
                    {localized("শিক্ষাগত যোগ্যতা", "Qualifications")}
                  </p>
                  <p className="mt-1 font-semibold">{teacher.qualification || "—"}</p>
                </div>
                <div className="rounded-xl border bg-muted/40 p-4">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase text-secondary">
                    <Briefcase className="h-4 w-4" />
                    {localized("অভিজ্ঞতা", "Experience")}
                  </p>
                  <p className="mt-1 font-semibold">{teacher.experience || "—"}</p>
                </div>
                <div className="rounded-xl border bg-muted/40 p-4">
                  <p className="flex items-center gap-2 text-xs font-bold uppercase text-secondary">
                    <ShieldCheck className="h-4 w-4" />
                    {localized("দায়িত্বসমূহ", "Responsibilities")}
                  </p>
                  <p className="mt-1 font-semibold">{teacher.responsibilities || "—"}</p>
                </div>
              </div>

              {teacher.joinDate && (
                <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 text-primary" />
                  {localized("যোগদানের তারিখ:", "Joining Date:")} {teacher.joinDate}
                </p>
              )}

              <div className="mt-6 rounded-xl border bg-background p-5">
                <h3 className="font-bold text-primary">{localized("সংক্ষিপ্ত পরিচিতি", "Biography")}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">
                  {localized(teacher.bio, teacher.bioEn)}
                </p>
              </div>
            </article>
          ) : null}
        </div>
      </section>
    </ContentPage>
  );
}
