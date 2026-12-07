import { useEffect, useState, type FormEvent } from "react";
import { Check, Lock, Plus, Send, Trash2, Unlock, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLASS_OPTIONS, DAYS_OF_WEEK } from "@/data/schoolData";
import { smsApi } from "@/lib/sms-api";

const inputCls = "mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm";

export function AdminAdmissionsPanel() {
  const [items, setItems] = useState<Array<{ id: string; applicationId: string; studentNameBn: string; applyingClass: string; academicYear: string; guardianName: string; guardianPhone: string; status: string; remarks?: string; enrolledStudentId?: string }>>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const res = await smsApi.get<{ items: typeof items }>(`/sms/admissions?status=${encodeURIComponent(statusFilter)}`);
      setItems(res.items ?? []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load admissions.");
    }
  };

  useEffect(() => {
    void load();
  }, [statusFilter]);

  async function updateStatus(id: string, status: string) {
    const remarks = window.prompt("Optional admin review remarks:", "") ?? "";
    try {
      await smsApi.patch(`/sms/admissions/${id}`, { status, remarks });
      setMsg(`Application marked ${status}.`);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Update failed.");
    }
  }

  async function enroll(id: string) {
    const section = window.prompt("Assign section (e.g. A):", "A") ?? "A";
    const roll = window.prompt("Assign class roll (leave blank for auto):", "") ?? "";
    try {
      const res = await smsApi.post<{ studentId: string }>(`/sms/admissions/${id}/enroll`, { section, roll });
      setMsg(`Enrolled as Student ID: ${res.studentId}`);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Enrollment failed.");
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Admission Applications</h2>
          <p className="text-sm text-muted-foreground">Review online applications, update status, and enroll approved applicants as students.</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border bg-card px-3 py-2 text-sm">
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}
      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            No admission applications found.
          </p>
        ) : (
          items.map((app) => (
            <div key={app.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4">
              <div>
                <p className="font-bold">
                  {app.studentNameBn} <span className="font-mono text-xs text-primary">({app.applicationId})</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {app.applyingClass} ({app.academicYear}) · Guardian: {app.guardianName} ({app.guardianPhone})
                </p>
                {app.enrolledStudentId && (
                  <p className="mt-1 text-xs font-bold text-emerald-700">Enrolled: {app.enrolledStudentId}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold uppercase">{app.status}</span>
                {!app.enrolledStudentId && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => void updateStatus(app.id, "reviewed")}>Review</Button>
                    <Button size="sm" variant="outline" onClick={() => void updateStatus(app.id, "rejected")}>Reject</Button>
                    <Button size="sm" onClick={() => void enroll(app.id)}>
                      <UserPlus /> Approve & Enroll
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export function AdminAttendancePanel() {
  const [mode, setMode] = useState<"student" | "teacher">("student");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [className, setClassName] = useState("Class 6");
  const [section, setSection] = useState("A");
  const [students, setStudents] = useState<Array<{ studentId: string; nameBn: string; roll: string; className: string; section: string }>>([]);
  const [teachers, setTeachers] = useState<Array<{ teacherId: string; nameBn: string; designation: string }>>([]);
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [allowOverwrite, setAllowOverwrite] = useState(false);
  const [history, setHistory] = useState<Array<{ id: string; date: string; targetId: string; targetName: string; status: string; className?: string; history?: unknown[] }>>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const loadRoster = async () => {
    try {
      const [sRes, tRes, aRes] = await Promise.all([
        smsApi.get<{ items: typeof students }>("/sms/students"),
        smsApi.get<{ items: typeof teachers }>("/sms/teachers"),
        smsApi.get<{ items: typeof history }>(`/sms/attendance?type=${mode}&date=${date}`),
      ]);
      setStudents(sRes.items ?? []);
      setTeachers(tRes.items ?? []);
      setHistory(aRes.items ?? []);
      const map: Record<string, string> = {};
      (aRes.items ?? []).forEach((rec) => {
        map[rec.targetId] = rec.status;
      });
      setStatuses(map);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load attendance data.");
    }
  };

  useEffect(() => {
    void loadRoster();
  }, [mode, date]);

  const activeList =
    mode === "student"
      ? students
          .filter((s) => s.className === className && s.section === section)
          .map((s) => ({ targetId: s.studentId, targetName: s.nameBn, roll: s.roll }))
      : teachers.map((t) => ({ targetId: t.teacherId, targetName: t.nameBn, roll: t.designation }));

  async function submitAttendance() {
    setErr("");
    setMsg("");
    try {
      const entries = activeList.map((item) => ({
        targetId: item.targetId,
        targetName: item.targetName,
        roll: item.roll,
        status: statuses[item.targetId] ?? "present",
      }));
      const res = await smsApi.post<{ inserted: number; updated: number; skipped: number }>("/sms/attendance/bulk", {
        type: mode,
        date,
        className: mode === "student" ? className : "",
        section: mode === "student" ? section : "",
        entries,
        allowOverwrite,
      });
      setMsg(`Saved attendance: ${res.inserted} new, ${res.updated} updated, ${res.skipped} duplicate(s) skipped.`);
      await loadRoster();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save attendance.");
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Attendance Management</h2>
          <p className="text-sm text-muted-foreground">Daily student and teacher attendance with duplicate prevention and correction history.</p>
        </div>
        <div className="flex rounded-xl bg-muted p-1">
          <button type="button" onClick={() => setMode("student")} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${mode === "student" ? "bg-card text-primary shadow-sm" : ""}`}>Student Attendance</button>
          <button type="button" onClick={() => setMode("teacher")} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${mode === "teacher" ? "bg-card text-primary shadow-sm" : ""}`}>Teacher Attendance</button>
        </div>
      </div>

      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      <div className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4">
        <label className="text-xs font-semibold">
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
        </label>
        {mode === "student" && (
          <>
            <label className="text-xs font-semibold">
              Class
              <select value={className} onChange={(e) => setClassName(e.target.value)} className={inputCls}>
                {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold">
              Section
              <input value={section} onChange={(e) => setSection(e.target.value)} className={`${inputCls} w-20`} />
            </label>
          </>
        )}
        <label className="flex items-center gap-2 text-xs font-semibold pb-2">
          <input type="checkbox" checked={allowOverwrite} onChange={(e) => setAllowOverwrite(e.target.checked)} />
          Allow correction (logs history)
        </label>
        <Button size="sm" onClick={() => void submitAttendance()} disabled={activeList.length === 0}>
          <Check /> Save Attendance
        </Button>
      </div>

      <div className="space-y-2">
        {activeList.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            No {mode === "student" ? `active students found in ${className} (${section})` : "teachers found"}. Add records first.
          </p>
        ) : (
          activeList.map((item) => {
            const current = statuses[item.targetId] ?? "present";
            return (
              <div key={item.targetId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-sm">
                <div>
                  <strong>{item.targetName}</strong>
                  <span className="ml-2 text-xs text-muted-foreground">({item.targetId} · {item.roll})</span>
                </div>
                <div className="flex gap-1.5">
                  {(["present", "absent", "late", "leave"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatuses((p) => ({ ...p, [item.targetId]: st }))}
                      className={`rounded-lg border px-3 py-1 text-xs font-bold capitalize ${
                        current === st ? "border-primary bg-primary text-primary-foreground" : "bg-background"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {history.length > 0 && (
        <div className="rounded-xl border bg-card p-4">
          <h3 className="text-sm font-bold text-primary">Saved Records for {date} ({history.length})</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {history.slice(0, 12).map((h) => (
              <div key={h.id} className="rounded-lg border bg-background p-2.5">
                <span className="font-semibold">{h.targetName}</span> — <span className="uppercase font-bold text-primary">{h.status}</span>
                {h.history && h.history.length > 0 && <span className="ml-1 text-amber-600">({h.history.length} edits)</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export function AdminExamsPanel() {
  const [exams, setExams] = useState<Array<{ id: string; titleBn: string; titleEn?: string; className: string; academicYear: string; startDate?: string; status: string }>>([]);
  const [students, setStudents] = useState<Array<{ studentId: string; nameBn: string; roll: string; className: string; section: string }>>([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [subjectCode, setSubjectCode] = useState("101");
  const [subjectName, setSubjectName] = useState("বাংলা");
  const [fullMarks, setFullMarks] = useState("100");
  const [marksDraft, setMarksDraft] = useState<Record<string, { written: string; mcq: string; practical: string }>>({});
  const [newExam, setNewExam] = useState({ titleBn: "", titleEn: "", className: "Class 6", academicYear: "2026", startDate: "", endDate: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const [eRes, sRes] = await Promise.all([
        smsApi.get<{ items: typeof exams }>("/sms/exams"),
        smsApi.get<{ items: typeof students }>("/sms/students"),
      ]);
      setExams(eRes.items ?? []);
      setStudents(sRes.items ?? []);
      if (!selectedExamId && eRes.items?.[0]) setSelectedExamId(eRes.items[0].id);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load exams.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const currentExam = exams.find((e) => e.id === selectedExamId);
  const examStudents = currentExam ? students.filter((s) => s.className === currentExam.className) : [];

  async function createExam(e: FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      await smsApi.post("/sms/exams", newExam);
      setMsg("Exam created.");
      setNewExam({ ...newExam, titleBn: "", titleEn: "" });
      await load();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Failed to create exam.");
    }
  }

  async function saveMarks() {
    if (!currentExam) return;
    setErr("");
    try {
      const entries = examStudents.map((s) => {
        const d = marksDraft[s.studentId] ?? { written: "0", mcq: "0", practical: "0" };
        return {
          studentId: s.studentId,
          studentName: s.nameBn,
          section: s.section,
          roll: s.roll,
          written: Number(d.written) || 0,
          mcq: Number(d.mcq) || 0,
          practical: Number(d.practical) || 0,
        };
      });
      const res = await smsApi.post<{ saved: number }>("/sms/marks/bulk", {
        examId: currentExam.id,
        subjectCode,
        subjectName,
        fullMarks: Number(fullMarks) || 100,
        entries,
      });
      setMsg(`Saved marks for ${res.saved} student(s).`);
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Failed to save marks.");
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Examinations, Marks & Results</h2>
        <p className="text-sm text-muted-foreground">Create exams, enter Written/MCQ/Practical marks, lock marks, and publish official Marksheets.</p>
      </div>
      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      <form onSubmit={createExam} className="grid gap-3 rounded-2xl border bg-card p-5 sm:grid-cols-6 sm:items-end">
        <label className="text-xs font-semibold sm:col-span-2">
          Exam Title *
          <input required placeholder="বার্ষিক পরীক্ষা ২০২৬" value={newExam.titleBn} onChange={(e) => setNewExam({ ...newExam, titleBn: e.target.value })} className={inputCls} />
        </label>
        <label className="text-xs font-semibold">
          Class
          <select value={newExam.className} onChange={(e) => setNewExam({ ...newExam, className: e.target.value })} className={inputCls}>
            {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
          </select>
        </label>
        <label className="text-xs font-semibold">
          Year
          <input required value={newExam.academicYear} onChange={(e) => setNewExam({ ...newExam, academicYear: e.target.value })} className={inputCls} />
        </label>
        <label className="text-xs font-semibold">
          Start Date
          <input type="date" value={newExam.startDate} onChange={(e) => setNewExam({ ...newExam, startDate: e.target.value })} className={inputCls} />
        </label>
        <Button type="submit" size="sm"><Plus /> Create Exam</Button>
      </form>

      <div className="space-y-2">
        {exams.map((ex) => (
          <div key={ex.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
            <div>
              <p className="font-bold">{ex.titleBn}</p>
              <p className="text-xs text-muted-foreground">{ex.className} · {ex.academicYear} · Status: <strong className="uppercase text-primary">{ex.status}</strong></p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant={selectedExamId === ex.id ? "default" : "outline"} onClick={() => setSelectedExamId(ex.id)}>Select</Button>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await smsApi.post(`/sms/exams/${ex.id}/lock`, { locked: ex.status !== "locked" });
                  await load();
                }}
              >
                {ex.status === "locked" ? <><Unlock /> Unlock</> : <><Lock /> Lock</>}
              </Button>
              <Button
                size="sm"
                onClick={async () => {
                  try {
                    const r = await smsApi.post<{ publishedCount: number }>(`/sms/exams/${ex.id}/publish`, {});
                    setMsg(`Published results for ${r.publishedCount} student(s)! Viewable on /results.`);
                    await load();
                  } catch (e2) {
                    setErr(e2 instanceof Error ? e2.message : "Publish failed.");
                  }
                }}
              >
                <Send /> Publish Result
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="text-destructive"
                onClick={async () => {
                  if (!window.confirm("Delete this exam and all its marks?")) return;
                  await smsApi.del(`/sms/exams/${ex.id}`);
                  await load();
                }}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {currentExam && (
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold text-primary">Marks Entry — {currentExam.titleBn} ({currentExam.className})</h3>
          <div className="grid gap-3 sm:grid-cols-4">
            <input placeholder="Subject Code (101)" value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} className={inputCls} />
            <input placeholder="Subject Name" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} className={inputCls} />
            <input placeholder="Full Marks" type="number" value={fullMarks} onChange={(e) => setFullMarks(e.target.value)} className={inputCls} />
            <Button onClick={() => void saveMarks()} disabled={examStudents.length === 0}>Save Subject Marks</Button>
          </div>
          {examStudents.length === 0 ? (
            <p className="text-sm text-muted-foreground">No students enrolled in {currentExam.className} yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-muted/60 text-xs">
                    <th className="p-2">Roll / ID</th>
                    <th className="p-2">Student</th>
                    <th className="p-2">Written</th>
                    <th className="p-2">MCQ</th>
                    <th className="p-2">Practical</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {examStudents.map((st) => {
                    const d = marksDraft[st.studentId] ?? { written: "", mcq: "", practical: "" };
                    return (
                      <tr key={st.studentId}>
                        <td className="p-2 font-mono text-xs">{st.roll} ({st.studentId})</td>
                        <td className="p-2 font-semibold">{st.nameBn}</td>
                        <td className="p-2"><input type="number" value={d.written} onChange={(e) => setMarksDraft((p) => ({ ...p, [st.studentId]: { ...d, written: e.target.value } }))} className="w-20 rounded border px-2 py-1 text-sm" /></td>
                        <td className="p-2"><input type="number" value={d.mcq} onChange={(e) => setMarksDraft((p) => ({ ...p, [st.studentId]: { ...d, mcq: e.target.value } }))} className="w-20 rounded border px-2 py-1 text-sm" /></td>
                        <td className="p-2"><input type="number" value={d.practical} onChange={(e) => setMarksDraft((p) => ({ ...p, [st.studentId]: { ...d, practical: e.target.value } }))} className="w-20 rounded border px-2 py-1 text-sm" /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export function AdminRoutineCalendarPanel() {
  const [routines, setRoutines] = useState<Array<{ id: string; className: string; section: string; day: string; period: number; startTime: string; endTime: string; subjectName: string; teacherName?: string }>>([]);
  const [events, setEvents] = useState<Array<{ id: string; titleBn: string; category: string; startDate: string; endDate?: string }>>([]);
  const [rForm, setRForm] = useState({ className: "Class 6", section: "A", day: "Sunday", period: "1", startTime: "10:00", endTime: "10:45", subjectName: "", teacherName: "", room: "" });
  const [eForm, setEForm] = useState({ titleBn: "", titleEn: "", category: "event", startDate: "", endDate: "", descriptionBn: "", audience: "সকল শিক্ষার্থী" });
  const [msg, setMsg] = useState("");

  const load = async () => {
    const [rRes, eRes] = await Promise.all([
      smsApi.get<{ items: typeof routines }>("/sms/routines"),
      smsApi.get<{ items: typeof events }>("/sms/academic-events"),
    ]);
    setRoutines(rRes.items ?? []);
    setEvents(eRes.items ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Class Routine & Academic Calendar</h2>
        <p className="text-sm text-muted-foreground">Publish class timetable slots and academic calendar events/holidays.</p>
      </div>
      {msg && <p className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">{msg}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Add Routine Slot</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await smsApi.post("/sms/routines", { ...rForm, period: Number(rForm.period) || 1, academicYear: "2026" });
              setMsg("Routine slot saved.");
              setRForm({ ...rForm, subjectName: "" });
              await load();
            }}
            className="grid gap-2.5 sm:grid-cols-2"
          >
            <select value={rForm.className} onChange={(e) => setRForm({ ...rForm, className: e.target.value })} className={inputCls}>
              {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
            </select>
            <input placeholder="Section" value={rForm.section} onChange={(e) => setRForm({ ...rForm, section: e.target.value })} className={inputCls} />
            <select value={rForm.day} onChange={(e) => setRForm({ ...rForm, day: e.target.value })} className={inputCls}>
              {DAYS_OF_WEEK.map((d) => <option key={d.value} value={d.value}>{d.labelEn}</option>)}
            </select>
            <input type="number" placeholder="Period #" value={rForm.period} onChange={(e) => setRForm({ ...rForm, period: e.target.value })} className={inputCls} />
            <input placeholder="Start (10:00)" value={rForm.startTime} onChange={(e) => setRForm({ ...rForm, startTime: e.target.value })} className={inputCls} />
            <input placeholder="End (10:45)" value={rForm.endTime} onChange={(e) => setRForm({ ...rForm, endTime: e.target.value })} className={inputCls} />
            <input required placeholder="Subject Name" value={rForm.subjectName} onChange={(e) => setRForm({ ...rForm, subjectName: e.target.value })} className={inputCls} />
            <input placeholder="Teacher Name" value={rForm.teacherName} onChange={(e) => setRForm({ ...rForm, teacherName: e.target.value })} className={inputCls} />
            <Button type="submit" size="sm" className="sm:col-span-2"><Plus /> Add Slot</Button>
          </form>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {routines.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-2.5 text-xs">
                <span className="min-w-0 flex-1 break-words"><strong>{r.className} ({r.section})</strong> · {r.day} P{r.period}: {r.subjectName} ({r.startTime}-{r.endTime})</span>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/routines/${r.id}`); await load(); }}><Trash2 /></Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Add Calendar Event</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await smsApi.post("/sms/academic-events", { ...eForm, academicYear: "2026" });
              setMsg("Calendar event added.");
              setEForm({ ...eForm, titleBn: "", titleEn: "", descriptionBn: "" });
              await load();
            }}
            className="grid gap-2.5 sm:grid-cols-2"
          >
            <input required placeholder="Event Title (Bn)" value={eForm.titleBn} onChange={(e) => setEForm({ ...eForm, titleBn: e.target.value })} className={`${inputCls} sm:col-span-2`} />
            <select value={eForm.category} onChange={(e) => setEForm({ ...eForm, category: e.target.value })} className={inputCls}>
              <option value="event">Event</option>
              <option value="exam">Exam</option>
              <option value="holiday">Holiday</option>
              <option value="meeting">Parent Meeting</option>
              <option value="co-curricular">Co-curricular</option>
            </select>
            <input required type="date" value={eForm.startDate} onChange={(e) => setEForm({ ...eForm, startDate: e.target.value })} className={inputCls} />
            <input placeholder="Description" value={eForm.descriptionBn} onChange={(e) => setEForm({ ...eForm, descriptionBn: e.target.value })} className={`${inputCls} sm:col-span-2`} />
            <Button type="submit" size="sm" className="sm:col-span-2"><Plus /> Add Event</Button>
          </form>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {events.map((ev) => (
              <div key={ev.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-2.5 text-xs">
                <span className="min-w-0 flex-1 break-words"><strong>{ev.startDate}</strong> · [{ev.category}] {ev.titleBn}</span>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/academic-events/${ev.id}`); await load(); }}><Trash2 /></Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
