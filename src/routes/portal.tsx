import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  Check,
  CreditCard,
  ExternalLink,
  FileSpreadsheet,
  GraduationCap,
  LogOut,
  MessageSquare,
  Printer,
  Send,
  User,
} from "lucide-react";
import { AdminLogin, adminLogout, getAdminSession, type AdminUser } from "@/components/admin/AdminLogin";
import { Button } from "@/components/ui/button";
import { logo } from "@/data/photos";
import { CLASS_OPTIONS } from "@/data/schoolData";
import { AUTH_EXPIRED_EVENT } from "@/lib/database-api";
import { smsApi } from "@/lib/sms-api";

export const Route = createFileRoute("/portal")({
  head: () => ({
    meta: [{ title: "স্কুল পোর্টাল | আলোকদিয়া উচ্চ বিদ্যালয়" }, { name: "robots", content: "noindex" }],
  }),
  component: SchoolPortalPage,
});

type NotificationItem = {
  id: string;
  titleBn: string;
  messageBn: string;
  category: string;
  readBy?: string[];
  createdAt?: string;
};

function SchoolPortalPage() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadPortalMe = async () => {
    try {
      const me = await smsApi.get<{ user: AdminUser; notifications: NotificationItem[] }>("/portal/me");
      setUser(me.user);
      setNotifications(me.notifications ?? []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    void getAdminSession()
      .then(async (sessionUser) => {
        setUser(sessionUser);
        if (sessionUser) await loadPortalMe();
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const onAuthExpired = () => setUser(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onAuthExpired);
  }, []);

  if (!ready) return <div className="min-h-screen bg-background" />;
  if (!user) {
    return (
      <AdminLogin
        onSuccess={async (u) => {
          setUser(u);
          await loadPortalMe();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-muted/35 font-sans">
      <header className="no-print sticky top-0 z-20 border-b bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <img src={logo} alt="" className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-bold sm:text-base">
              Alokdia School Portal — <span className="uppercase text-primary">{user.role}</span>
            </h1>
            <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
              Signed in as {user.displayName || user.username}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
            {(user.role === "admin" || user.role === "superadmin") && (
              <Button asChild size="sm" variant="default" className="h-8 px-2.5 text-xs sm:h-9 sm:px-3 sm:text-sm">
                <Link to="/admin">Admin Panel</Link>
              </Button>
            )}
            <Button asChild variant="outline" size="sm" className="h-8 px-2.5 text-xs sm:h-9 sm:px-3 sm:text-sm">
              <Link to="/">
                <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Website</span>
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs sm:h-9 sm:px-3 sm:text-sm"
              onClick={async () => {
                await adminLogout();
                setUser(null);
              }}
            >
              <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {notifications.length > 0 && (
          <section className="no-print rounded-2xl border bg-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-primary">
              <Bell className="h-4 w-4" /> Portal Notifications ({notifications.length})
            </h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {notifications.slice(0, 4).map((n) => (
                <div key={n.id} className="rounded-xl border bg-background p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-foreground">{n.titleBn}</strong>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
                      {n.category}
                    </span>
                  </div>
                  <p className="mt-1 text-muted-foreground">{n.messageBn}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {user.role === "teacher" && <TeacherPortalView />}
        {user.role === "student" && <StudentPortalView />}
        {user.role === "parent" && <ParentPortalView />}
        {(user.role === "admin" || user.role === "superadmin") && (
          <div className="rounded-2xl border bg-card p-8 text-center space-y-4">
            <GraduationCap className="mx-auto h-12 w-12 text-primary" />
            <h2 className="text-xl font-bold">Welcome, {user.displayName || user.username}</h2>
            <p className="text-sm text-muted-foreground">
              You are signed in with {user.role} privileges. Manage website content, students, teachers, attendance, exams, and fees from the Admin Panel.
            </p>
            <Button asChild>
              <Link to="/admin">Go to Full Admin & SMS Dashboard</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

function TeacherPortalView() {
  const [data, setData] = useState<{
    teacher: { nameBn?: string; designation?: string; department?: string; teacherId?: string } | null;
    subjects: Array<{ code: string; nameBn: string; className: string; fullMarks: number }>;
    routines: Array<{ day: string; period: number; startTime: string; endTime: string; className: string; section: string; subjectName: string }>;
    exams: Array<{ id: string; titleBn: string; className: string; status: string }>;
    students: Array<{ studentId: string; nameBn: string; className: string; section: string; roll: string }>;
  } | null>(null);
  const [tab, setTab] = useState<"overview" | "attendance" | "marks">("overview");
  const [attClass, setAttClass] = useState("Class 6");
  const [attSection, setAttSection] = useState("A");
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attMap, setAttMap] = useState<Record<string, string>>({});
  const [examId, setExamId] = useState("");
  const [subCode, setSubCode] = useState("101");
  const [subName, setSubName] = useState("বাংলা");
  const [marksDraft, setMarksDraft] = useState<Record<string, { written: string; mcq: string; practical: string }>>({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    smsApi
      .get<NonNullable<typeof data>>("/portal/teacher/overview")
      .then((res) => {
        setData(res);
        if (res.exams?.[0]) setExamId(res.exams[0].id);
      })
      .catch((e) => setErr(e instanceof Error ? e.message : "Could not load teacher data."));
  }, []);

  const classStudents = (data?.students ?? []).filter((s) => s.className === attClass && s.section === attSection);
  const selectedExam = data?.exams.find((e) => e.id === examId);
  const examStudents = selectedExam ? (data?.students ?? []).filter((s) => s.className === selectedExam.className) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-6">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <User className="h-7 w-7" />
          </span>
          <div>
            <h2 className="text-xl font-bold">{data?.teacher?.nameBn || "Teacher Portal"}</h2>
            <p className="text-sm text-muted-foreground">
              {data?.teacher?.designation || "Faculty"} · {data?.teacher?.department || "Alokdia High School"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["overview", "attendance", "marks"] as const).map((t) => (
            <Button key={t} size="sm" variant={tab === t ? "default" : "outline"} onClick={() => setTab(t)}>
              {t === "overview" ? "Profile & Routine" : t === "attendance" ? "Mark Attendance" : "Marks Entry"}
            </Button>
          ))}
        </div>
      </div>

      {(msg || err) && (
        <p className={`rounded-xl border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/30 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-card p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-bold text-primary"><BookOpen className="h-4 w-4" /> Assigned Subjects</h3>
            {(data?.subjects ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No subjects mapped yet.</p>
            ) : (
              data?.subjects.map((s, i) => (
                <div key={i} className="rounded-xl border bg-background p-3 text-sm">
                  <strong>{s.nameBn}</strong> ({s.code}) · {s.className} · Full Marks: {s.fullMarks}
                </div>
              ))
            )}
          </div>
          <div className="rounded-2xl border bg-card p-5 space-y-3">
            <h3 className="flex items-center gap-2 font-bold text-primary"><CalendarDays className="h-4 w-4" /> Class Routine</h3>
            {(data?.routines ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No routine slots assigned yet.</p>
            ) : (
              data?.routines.map((r, i) => (
                <div key={i} className="rounded-xl border bg-background p-3 text-sm">
                  <strong>{r.day} P{r.period}</strong> ({r.startTime}-{r.endTime}) · {r.className} ({r.section}) — {r.subjectName}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "attendance" && (
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-xs font-semibold">Date<input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className="mt-1 block rounded-lg border bg-background px-3 py-2 text-sm" /></label>
            <label className="text-xs font-semibold">
              Class
              <select value={attClass} onChange={(e) => setAttClass(e.target.value)} className="mt-1 block rounded-lg border bg-background px-3 py-2 text-sm">
                {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold">Section<input value={attSection} onChange={(e) => setAttSection(e.target.value)} className="mt-1 block w-20 rounded-lg border bg-background px-3 py-2 text-sm" /></label>
            <Button
              size="sm"
              disabled={classStudents.length === 0}
              onClick={async () => {
                setErr("");
                try {
                  const res = await smsApi.post<{ inserted: number; skipped: number }>("/sms/attendance/bulk", {
                    type: "student",
                    date: attDate,
                    className: attClass,
                    section: attSection,
                    entries: classStudents.map((s) => ({ targetId: s.studentId, targetName: s.nameBn, roll: s.roll, status: attMap[s.studentId] ?? "present" })),
                  });
                  setMsg(`Attendance submitted: ${res.inserted} saved, ${res.skipped} duplicate(s) skipped.`);
                } catch (e) {
                  setErr(e instanceof Error ? e.message : "Failed to submit attendance.");
                }
              }}
            >
              <Check /> Submit Attendance
            </Button>
          </div>
          {classStudents.map((s) => {
            const val = attMap[s.studentId] ?? "present";
            return (
              <div key={s.studentId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background px-3 py-2.5 text-sm sm:px-4">
                <span><strong>{s.nameBn}</strong> (Roll {s.roll})</span>
                <div className="flex gap-1.5">
                  {(["present", "absent", "late"] as const).map((st) => (
                    <button key={st} type="button" onClick={() => setAttMap((p) => ({ ...p, [s.studentId]: st }))} className={`rounded border px-3 py-1 text-xs font-bold capitalize ${val === st ? "bg-primary text-primary-foreground" : ""}`}>{st}</button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "marks" && (
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <select value={examId} onChange={(e) => setExamId(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">
              {(data?.exams ?? []).map((ex) => <option key={ex.id} value={ex.id}>{ex.titleBn} ({ex.status})</option>)}
            </select>
            <input placeholder="Subject Code" value={subCode} onChange={(e) => setSubCode(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm" />
            <input placeholder="Subject Name" value={subName} onChange={(e) => setSubName(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm" />
            <Button
              disabled={!selectedExam || examStudents.length === 0}
              onClick={async () => {
                setErr("");
                try {
                  const res = await smsApi.post<{ saved: number }>("/sms/marks/bulk", {
                    examId,
                    subjectCode: subCode,
                    subjectName: subName,
                    fullMarks: 100,
                    entries: examStudents.map((s) => {
                      const d = marksDraft[s.studentId] ?? { written: "0", mcq: "0", practical: "0" };
                      return { studentId: s.studentId, studentName: s.nameBn, section: s.section, roll: s.roll, written: Number(d.written) || 0, mcq: Number(d.mcq) || 0, practical: Number(d.practical) || 0 };
                    }),
                  });
                  setMsg(`Saved marks for ${res.saved} student(s).`);
                } catch (e) {
                  setErr(e instanceof Error ? e.message : "Could not save marks.");
                }
              }}
            >
              Save Marks
            </Button>
          </div>
          {examStudents.map((s) => {
            const d = marksDraft[s.studentId] ?? { written: "", mcq: "", practical: "" };
            return (
              <div key={s.studentId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-3 text-sm">
                <span><strong>{s.nameBn}</strong> (Roll {s.roll})</span>
                <div className="flex gap-2">
                  <input type="number" placeholder="Written" value={d.written} onChange={(e) => setMarksDraft((p) => ({ ...p, [s.studentId]: { ...d, written: e.target.value } }))} className="w-20 rounded border px-2 py-1 text-xs" />
                  <input type="number" placeholder="MCQ" value={d.mcq} onChange={(e) => setMarksDraft((p) => ({ ...p, [s.studentId]: { ...d, mcq: e.target.value } }))} className="w-20 rounded border px-2 py-1 text-xs" />
                  <input type="number" placeholder="Practical" value={d.practical} onChange={(e) => setMarksDraft((p) => ({ ...p, [s.studentId]: { ...d, practical: e.target.value } }))} className="w-20 rounded border px-2 py-1 text-xs" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StudentPortalView() {
  const [data, setData] = useState<{
    student: { studentId: string; nameBn: string; className: string; section: string; roll: string; academicYear: string; guardianName?: string } | null;
    attendance: Array<{ date: string; status: string }>;
    results: Array<{ id: string; examTitle: string; overallGrade: string; gpa: number; totalObtained: number; totalFullMarks: number }>;
    routines: Array<{ day: string; period: number; startTime: string; endTime: string; subjectName: string }>;
    fees: Array<{ receiptNo: string; title: string; amountPaid: number; amountDue: number; status: string; paidDate?: string }>;
  } | null>(null);

  useEffect(() => {
    smsApi.get<NonNullable<typeof data>>("/portal/student/overview").then(setData).catch(() => {});
  }, []);

  if (!data?.student) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">
        No linked Student ID found for this account yet. Please contact the school office.
      </div>
    );
  }

  const totalAtt = data.attendance.length;
  const presentAtt = data.attendance.filter((a) => a.status === "present" || a.status === "late").length;
  const attPct = totalAtt ? Math.round((presentAtt / totalAtt) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="print-sheet flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-6">
        <div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">{data.student.studentId}</span>
          <h2 className="mt-2 text-2xl font-bold">{data.student.nameBn}</h2>
          <p className="text-sm text-muted-foreground">
            {data.student.className} · Section {data.student.section} · Roll {data.student.roll} ({data.student.academicYear})
          </p>
        </div>
        <Button className="no-print" variant="outline" size="sm" onClick={() => window.print()}>
          <Printer /> Print Summary
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5">
          <CalendarCheck className="h-6 w-6 text-primary" />
          <p className="mt-2 text-xs text-muted-foreground">Attendance Rate</p>
          <p className="text-2xl font-extrabold">{totalAtt ? `${attPct}%` : "—"}</p>
          <p className="text-xs text-muted-foreground">{presentAtt}/{totalAtt} days recorded</p>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <Award className="h-6 w-6 text-secondary" />
          <p className="mt-2 text-xs text-muted-foreground">Published Results</p>
          <p className="text-2xl font-extrabold">{data.results.length}</p>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <CreditCard className="h-6 w-6 text-primary" />
          <p className="mt-2 text-xs text-muted-foreground">Fee Receipts</p>
          <p className="text-2xl font-extrabold">{data.fees.length}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 space-y-3">
          <h3 className="flex items-center gap-2 font-bold text-primary"><FileSpreadsheet className="h-4 w-4" /> My Published Results</h3>
          {data.results.length === 0 ? (
            <p className="text-sm text-muted-foreground">No published results yet.</p>
          ) : (
            data.results.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-3 text-sm">
                <div>
                  <strong>{r.examTitle}</strong>
                  <p className="text-xs text-muted-foreground">Marks: {r.totalObtained}/{r.totalFullMarks}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  {r.overallGrade} (GPA {r.gpa})
                </span>
              </div>
            ))
          )}
        </div>
        <div className="rounded-2xl border bg-card p-5 space-y-3">
          <h3 className="flex items-center gap-2 font-bold text-primary"><CalendarDays className="h-4 w-4" /> Class Routine</h3>
          {data.routines.length === 0 ? (
            <p className="text-sm text-muted-foreground">Routine not assigned yet.</p>
          ) : (
            data.routines.map((r, i) => (
              <div key={i} className="rounded-xl border bg-background p-2.5 text-sm">
                <strong>{r.day} P{r.period}</strong> ({r.startTime}-{r.endTime}) — {r.subjectName}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ParentPortalView() {
  const [data, setData] = useState<{
    children: Array<{ studentId: string; nameBn: string; className: string; section: string; roll: string }>;
    attendance: Array<{ targetId: string; date: string; status: string }>;
    results: Array<{ id: string; studentId: string; examTitle: string; overallGrade: string; gpa: number; totalObtained: number; totalFullMarks: number }>;
    payments: Array<{ id: string; studentId: string; receiptNo: string; title: string; amountDue: number; amountPaid: number; status: string; paidDate?: string }>;
    inquiries: Array<{ id: string; subject: string; message: string; status: string; reply?: string }>;
  } | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("");

  const load = () => {
    smsApi.get<NonNullable<typeof data>>("/portal/parent/overview").then(setData).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  async function submitInquiry(e: FormEvent) {
    e.preventDefault();
    await smsApi.post("/portal/parent/inquiries", {
      subject,
      message,
      studentId: data?.children?.[0]?.studentId ?? "",
    });
    setSent("Your message has been sent to the school office.");
    setSubject("");
    setMessage("");
    load();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-card p-6">
        <h2 className="text-xl font-bold text-primary">Parent / Guardian Portal</h2>
        <p className="text-sm text-muted-foreground">
          Monitor your child&apos;s attendance, published results, fee dues, and communicate with the school.
        </p>
        {(data?.children ?? []).length === 0 ? (
          <p className="mt-4 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
            No linked child Student IDs configured yet. Please ask the school office to link your child&apos;s Student ID.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {data?.children.map((child) => {
              const att = data.attendance.filter((a) => a.targetId === child.studentId);
              const pres = att.filter((a) => a.status === "present" || a.status === "late").length;
              const childResults = data.results.filter((r) => r.studentId === child.studentId);
              const childFees = data.payments.filter((p) => p.studentId === child.studentId);
              return (
                <div key={child.studentId} className="rounded-2xl border bg-background p-5 space-y-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-primary">{child.studentId}</span>
                    <h3 className="text-lg font-bold">{child.nameBn}</h3>
                    <p className="text-xs text-muted-foreground">{child.className} ({child.section}) · Roll {child.roll}</p>
                  </div>
                  <p className="text-sm"><strong>Attendance:</strong> {att.length ? `${Math.round((pres / att.length) * 100)}% (${pres}/${att.length})` : "No records"}</p>
                  <div className="text-xs space-y-1">
                    <strong>Published Results:</strong>
                    {childResults.length === 0 ? <p className="text-muted-foreground">None yet</p> : childResults.map((r) => (
                      <p key={r.id}>{r.examTitle}: <strong>{r.overallGrade}</strong> (GPA {r.gpa})</p>
                    ))}
                  </div>
                  <div className="text-xs space-y-1">
                    <strong>Fee Payments:</strong>
                    {childFees.length === 0 ? <p className="text-muted-foreground">No entries</p> : childFees.map((f) => (
                      <p key={f.id}>{f.title} ({f.receiptNo}): ৳{f.amountPaid}/৳{f.amountDue} [{f.status}]</p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border bg-card p-6 space-y-4">
        <h3 className="flex items-center gap-2 font-bold text-primary"><MessageSquare className="h-4 w-4" /> Message School Office</h3>
        {sent && <p className="rounded-lg bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">{sent}</p>}
        <form onSubmit={submitInquiry} className="space-y-3">
          <input required placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          <textarea required rows={3} placeholder="Write your inquiry or leave request..." value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
          <Button type="submit" size="sm"><Send /> Send to School</Button>
        </form>
        {(data?.inquiries ?? []).map((inq) => (
          <div key={inq.id} className="rounded-xl border bg-background p-3 text-xs">
            <p><strong>{inq.subject}</strong> — <span className="uppercase text-primary">{inq.status}</span></p>
            <p className="mt-1 text-muted-foreground">{inq.message}</p>
            {inq.reply && <p className="mt-2 rounded bg-muted p-2 text-primary"><strong>School Reply:</strong> {inq.reply}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
