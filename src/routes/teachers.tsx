import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Briefcase, GraduationCap, Search, User, Users } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { fallbackTeachers, type PublicTeacher } from "@/data/schoolData";
import { DATABASE_API } from "@/lib/database-api";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/teachers")({
  head: () => ({ meta: [{ title: "শিক্ষক ও কর্মচারী বৃন্দ | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: TeachersPage,
});

function TeachersPage() {
  const { localized } = useLanguage();
  const [teachers, setTeachers] = useState<PublicTeacher[]>(fallbackTeachers);
  const [fromDb, setFromDb] = useState(false);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("all");
  const [roleType, setRoleType] = useState<"all" | "teacher" | "staff">("all");

  useEffect(() => {
    fetch(`${DATABASE_API}/public/teachers`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items?.length) {
          setTeachers(data.items);
          setFromDb(true);
        }
      })
      .catch(() => {});
  }, []);

  const departments = useMemo(() => {
    const set = new Set(teachers.map((t) => t.department).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [teachers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter((t) => {
      if (roleType !== "all" && t.type !== roleType) return false;
      if (dept !== "all" && t.department !== dept) return false;
      if (!q) return true;
      return (
        t.nameBn.toLowerCase().includes(q) ||
        t.nameEn.toLowerCase().includes(q) ||
        t.designation.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.department.toLowerCase().includes(q)
      );
    });
  }, [teachers, search, dept, roleType]);

  return (
    <ContentPage
      title="শিক্ষক ও কর্মচারী ডিরেক্টরি"
      titleEn="Teachers & Staff Directory"
      intro="আলোকদিয়া উচ্চ বিদ্যালয়ের শিক্ষক ও দাপ্তরিক কর্মচারীদের বিভাগভিত্তিক পরিচিতি ও প্রোফাইল।"
      introEn="Department-wise directory and profiles of teachers and staff at Alokdia High School."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-6">
          {!fromDb && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-foreground">
              <strong>{localized("তথ্য-নোট:", "Information Note:")}</strong>{" "}
              {localized(
                "এখানে ডিরেক্টরির নমুনা কাঠামো দেখানো হয়েছে। বিদ্যালয় কর্তৃপক্ষ এডমিন প্যানেল থেকে শিক্ষকদের প্রকৃত নাম, ছবি ও যোগ্যতা যুক্ত করলে তা স্বয়ংক্রিয়ভাবে প্রকাশিত হবে।",
                "Showing sample directory structure. Once the school administration adds verified faculty profiles in the Admin Panel, they will appear here automatically.",
              )}
            </div>
          )}

          {/* Search & Filters */}
          <div className="dashboard-panel p-5">
            <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr_auto]">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={localized("নাম, বিষয় বা পদবি দিয়ে খুঁজুন...", "Search by name, subject, or designation...")}
                  className="w-full rounded-xl border bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </label>

              <select
                value={dept}
                onChange={(e) => setDept(e.target.value)}
                aria-label={localized("বিভাগ নির্বাচন করুন", "Select department")}
                className="rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">{localized("সকল বিভাগ", "All Departments")}</option>
                {departments.slice(1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <div className="flex rounded-xl bg-muted p-1">
                {(
                  [
                    ["all", "সকল", "All"],
                    ["teacher", "শিক্ষক", "Teachers"],
                    ["staff", "কর্মচারী", "Staff"],
                  ] as const
                ).map(([key, bn, en]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRoleType(key)}
                    className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                      roleType === key ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
                    }`}
                  >
                    {localized(bn, en)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          {filtered.length === 0 ? (
            <div className="dashboard-panel p-10 text-center">
              <Users className="mx-auto h-10 w-10 text-muted-foreground" />
              <p className="mt-3 font-semibold">
                {localized("কোনো শিক্ষক বা কর্মচারী পাওয়া যায়নি।", "No matching teachers or staff found.")}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((teacher) => (
                <article
                  key={teacher.id}
                  className="dashboard-panel flex flex-col overflow-hidden p-6 transition hover:border-primary/50"
                >
                  <div className="flex items-start gap-4">
                    <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-primary/20 bg-muted">
                      {teacher.photo ? (
                        <img
                          src={teacher.photo}
                          alt={localized(teacher.nameBn, teacher.nameEn)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <User className="h-9 w-9 text-primary/60" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                        {localized(teacher.designation, teacher.designationEn)}
                      </span>
                      <h2 className="mt-1.5 text-lg font-bold leading-snug text-foreground">
                        {localized(teacher.nameBn, teacher.nameEn)}
                      </h2>
                      <p className="mt-0.5 text-xs font-semibold text-secondary">
                        {localized(teacher.department, teacher.departmentEn)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 border-t pt-4 text-sm text-muted-foreground">
                    {teacher.subject && (
                      <p className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 shrink-0 text-primary" />
                        <span className="line-clamp-1">{teacher.subject}</span>
                      </p>
                    )}
                    {teacher.qualification && (
                      <p className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 shrink-0 text-primary" />
                        <span className="line-clamp-1">{teacher.qualification}</span>
                      </p>
                    )}
                    {teacher.experience && (
                      <p className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 shrink-0 text-primary" />
                        <span className="line-clamp-1">{teacher.experience}</span>
                      </p>
                    )}
                  </div>

                  <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                    {localized(teacher.bio, teacher.bioEn)}
                  </p>

                  <Link
                    to="/teachers/$id"
                    params={{ id: teacher.id }}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-secondary"
                  >
                    {localized("বিস্তারিত প্রোফাইল দেখুন", "View Full Profile")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </ContentPage>
  );
}
