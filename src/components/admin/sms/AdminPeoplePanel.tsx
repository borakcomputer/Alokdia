import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowUpRight, Pencil, Plus, Printer, Search, Trash2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLASS_OPTIONS } from "@/data/schoolData";
import { fileToDataUrl } from "@/lib/admin-store";
import { uploadImageToImgbb } from "@/lib/imgbb";
import { smsApi } from "@/lib/sms-api";

type TeacherRecord = {
  id: string;
  teacherId: string;
  nameBn: string;
  nameEn?: string;
  photo?: string;
  designation: string;
  designationEn?: string;
  department: string;
  departmentEn?: string;
  subject?: string;
  qualification?: string;
  experience?: string;
  responsibilities?: string;
  bio?: string;
  bioEn?: string;
  phone?: string;
  email?: string;
  joinDate?: string;
  type: "teacher" | "staff";
  published: boolean;
  status: "active" | "archived";
};

type StudentRecord = {
  id: string;
  studentId: string;
  nameBn: string;
  nameEn?: string;
  photo?: string;
  dob?: string;
  gender?: string;
  bloodGroup?: string;
  phone?: string;
  address?: string;
  admissionDate?: string;
  className: string;
  section: string;
  roll: string;
  academicYear: string;
  status: "active" | "transferred" | "graduated";
  guardianName?: string;
  guardianRelation?: string;
  guardianPhone?: string;
  academicHistory?: Array<{ academicYear: string; className: string; section: string; roll: string }>;
};

const inputCls = "mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm";

export function AdminTeachersPanel() {
  const [items, setItems] = useState<TeacherRecord[]>([]);
  const [editing, setEditing] = useState<Partial<TeacherRecord> | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    try {
      const res = await smsApi.get<{ items: TeacherRecord[] }>("/sms/teachers");
      setItems(res.items ?? []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load teachers.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  async function onPhoto(file: File | undefined) {
    if (!file || !editing) return;
    setUploading(true);
    try {
      const img = await fileToDataUrl(file, 800, 0.85);
      const res = await uploadImageToImgbb({ data: { image: img } });
      setEditing({ ...editing, photo: res.url });
    } catch {
      const img = await fileToDataUrl(file, 400, 0.75);
      setEditing({ ...editing, photo: img });
    } finally {
      setUploading(false);
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setErr("");
    setMsg("");
    try {
      if (editing.id) {
        await smsApi.patch(`/sms/teachers/${editing.id}`, editing);
        setMsg("Teacher profile updated.");
      } else {
        await smsApi.post("/sms/teachers", editing);
        setMsg("Teacher profile created.");
      }
      setEditing(null);
      await load();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not save teacher.");
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this teacher/staff profile?")) return;
    await smsApi.del(`/sms/teachers/${id}`);
    setMsg("Profile deleted.");
    await load();
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Teachers & Staff Management</h2>
          <p className="text-sm text-muted-foreground">
            Add, edit, publish, or archive faculty and staff directory profiles.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() =>
            setEditing({
              teacherId: `T-${String(items.length + 1).padStart(3, "0")}`,
              nameBn: "",
              designation: "সহকারী শিক্ষক",
              department: "সাধারণ",
              type: "teacher",
              published: true,
              status: "active",
            })
          }
        >
          <Plus /> Add Teacher / Staff
        </Button>
      </div>

      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      {editing && (
        <form onSubmit={save} className="rounded-2xl border-2 border-primary/30 bg-card p-5 space-y-4">
          <h3 className="font-bold">{editing.id ? "Edit Teacher / Staff" : "Add Teacher / Staff"}</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm font-semibold">
              Teacher ID *
              <input required value={editing.teacherId ?? ""} onChange={(e) => setEditing({ ...editing, teacherId: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Type
              <select value={editing.type ?? "teacher"} onChange={(e) => setEditing({ ...editing, type: e.target.value as "teacher" | "staff" })} className={inputCls}>
                <option value="teacher">Teacher</option>
                <option value="staff">Staff</option>
              </select>
            </label>
            <label className="text-sm font-semibold">
              Status
              <select value={editing.status ?? "active"} onChange={(e) => setEditing({ ...editing, status: e.target.value as "active" | "archived" })} className={inputCls}>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <label className="text-sm font-semibold">
              Name (Bangla) *
              <input required value={editing.nameBn ?? ""} onChange={(e) => setEditing({ ...editing, nameBn: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Name (English)
              <input value={editing.nameEn ?? ""} onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Designation *
              <input required value={editing.designation ?? ""} onChange={(e) => setEditing({ ...editing, designation: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Department *
              <input required value={editing.department ?? ""} onChange={(e) => setEditing({ ...editing, department: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Subject(s)
              <input value={editing.subject ?? ""} onChange={(e) => setEditing({ ...editing, subject: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Qualification
              <input value={editing.qualification ?? ""} onChange={(e) => setEditing({ ...editing, qualification: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Experience
              <input value={editing.experience ?? ""} onChange={(e) => setEditing({ ...editing, experience: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Phone (Internal)
              <input value={editing.phone ?? ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Photo
              <input type="file" accept="image/*" onChange={(e) => void onPhoto(e.target.files?.[0])} className={inputCls} />
            </label>
          </div>
          <label className="block text-sm font-semibold">
            Responsibilities & Bio
            <textarea rows={2} value={editing.bio ?? ""} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} className={inputCls} />
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={editing.published !== false} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} />
            Publish on Public Website Directory
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={uploading}>{uploading ? "Uploading..." : "Save Profile"}</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {items.length === 0 ? (
          <p className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            No teachers added in MongoDB yet. Click “Add Teacher / Staff” to add verified faculty profiles.
          </p>
        ) : (
          items.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
              <div className="min-w-0 flex-1">
                <p className="font-bold">
                  {t.nameBn} <span className="text-xs font-normal text-muted-foreground">({t.teacherId})</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.designation} · {t.department} · {t.published ? "Published" : "Hidden"} · {t.status}
                </p>
              </div>
              <Button size="icon" variant="ghost" onClick={() => setEditing(t)} aria-label="Edit">
                <Pencil />
              </Button>
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => void remove(t.id)} aria-label="Delete">
                <Trash2 />
              </Button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export function AdminStudentsPanel() {
  const [items, setItems] = useState<StudentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [editing, setEditing] = useState<Partial<StudentRecord> | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [promoteClass, setPromoteClass] = useState("Class 7");
  const [promoteYear, setPromoteYear] = useState("2027");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const res = await smsApi.get<{ items: StudentRecord[] }>("/sms/students");
      setItems(res.items ?? []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load students.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((s) => {
      if (classFilter !== "all" && s.className !== classFilter) return false;
      if (!q) return true;
      return (
        s.studentId.toLowerCase().includes(q) ||
        s.nameBn.toLowerCase().includes(q) ||
        (s.nameEn ?? "").toLowerCase().includes(q) ||
        String(s.roll).includes(q) ||
        (s.guardianPhone ?? "").includes(q)
      );
    });
  }, [items, search, classFilter]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setErr("");
    setMsg("");
    try {
      if (editing.id) {
        await smsApi.patch(`/sms/students/${editing.id}`, editing);
        setMsg("Student updated.");
      } else {
        await smsApi.post("/sms/students", editing);
        setMsg("Student created.");
      }
      setEditing(null);
      await load();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Could not save student.");
    }
  }

  async function promoteSelected() {
    if (!selectedIds.length) return;
    if (!window.confirm(`Promote ${selectedIds.length} student(s) to ${promoteClass} (${promoteYear})?`)) return;
    try {
      const res = await smsApi.post<{ promoted: number }>("/sms/students/promote", {
        studentIds: selectedIds,
        nextClass: promoteClass,
        nextAcademicYear: promoteYear,
      });
      setMsg(`Promoted ${res.promoted} student(s).`);
      setSelectedIds([]);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Promotion failed.");
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Student Information Management</h2>
          <p className="text-sm text-muted-foreground">
            Manage student IDs, guardian contacts, academic years, and class promotions.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer /> Print List
          </Button>
          <Button
            size="sm"
            onClick={() =>
              setEditing({
                studentId: `STU-2026-${String(items.length + 1).padStart(4, "0")}`,
                nameBn: "",
                className: "Class 6",
                section: "A",
                roll: String(items.length + 1),
                academicYear: "2026",
                status: "active",
              })
            }
          >
            <Plus /> Add Student
          </Button>
        </div>
      </div>

      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      {editing && (
        <form onSubmit={save} className="rounded-2xl border-2 border-primary/30 bg-card p-5 space-y-4">
          <h3 className="font-bold">{editing.id ? "Edit Student" : "New Student"}</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sm font-semibold">
              Student ID *
              <input required value={editing.studentId ?? ""} onChange={(e) => setEditing({ ...editing, studentId: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Name (Bangla) *
              <input required value={editing.nameBn ?? ""} onChange={(e) => setEditing({ ...editing, nameBn: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Name (English)
              <input value={editing.nameEn ?? ""} onChange={(e) => setEditing({ ...editing, nameEn: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Class *
              <select value={editing.className ?? "Class 6"} onChange={(e) => setEditing({ ...editing, className: e.target.value })} className={inputCls}>
                {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Section *
              <input required value={editing.section ?? "A"} onChange={(e) => setEditing({ ...editing, section: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Roll *
              <input required value={editing.roll ?? ""} onChange={(e) => setEditing({ ...editing, roll: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Academic Year *
              <input required value={editing.academicYear ?? "2026"} onChange={(e) => setEditing({ ...editing, academicYear: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Date of Birth
              <input type="date" value={editing.dob ?? ""} onChange={(e) => setEditing({ ...editing, dob: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Status
              <select value={editing.status ?? "active"} onChange={(e) => setEditing({ ...editing, status: e.target.value as StudentRecord["status"] })} className={inputCls}>
                <option value="active">Active</option>
                <option value="transferred">Transferred</option>
                <option value="graduated">Graduated</option>
              </select>
            </label>
            <label className="text-sm font-semibold">
              Guardian Name
              <input value={editing.guardianName ?? ""} onChange={(e) => setEditing({ ...editing, guardianName: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Guardian Phone
              <input value={editing.guardianPhone ?? ""} onChange={(e) => setEditing({ ...editing, guardianPhone: e.target.value })} className={inputCls} />
            </label>
            <label className="text-sm font-semibold">
              Address
              <input value={editing.address ?? ""} onChange={(e) => setEditing({ ...editing, address: e.target.value })} className={inputCls} />
            </label>
          </div>
          <div className="flex gap-2">
            <Button type="submit">Save Student</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      )}

      {/* Search & Promotion Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, name, roll, phone..."
              className="rounded-lg border bg-background py-1.5 pl-9 pr-3 text-sm"
            />
          </div>
          <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="rounded-lg border bg-background px-3 py-1.5 text-sm">
            <option value="all">All Classes</option>
            {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
          </select>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <select value={promoteClass} onChange={(e) => setPromoteClass(e.target.value)} className="rounded-lg border bg-background px-2.5 py-1.5 text-xs">
              {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
            </select>
            <input value={promoteYear} onChange={(e) => setPromoteYear(e.target.value)} className="w-20 rounded-lg border bg-background px-2 py-1.5 text-xs" />
            <Button size="sm" onClick={() => void promoteSelected()}>
              <ArrowUpRight /> Promote ({selectedIds.length})
            </Button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="border-b bg-muted/60 text-xs uppercase text-muted-foreground">
              <th className="p-3 w-8">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && selectedIds.length === filtered.length}
                  onChange={(e) => setSelectedIds(e.target.checked ? filtered.map((s) => s.id) : [])}
                />
              </th>
              <th className="p-3">Student ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Class / Roll</th>
              <th className="p-3">Guardian</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-muted-foreground">
                  No students found.
                </td>
              </tr>
            ) : (
              filtered.map((st) => (
                <tr key={st.id} className="hover:bg-muted/30">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(st.id)}
                      onChange={(e) =>
                        setSelectedIds((prev) =>
                          e.target.checked ? [...prev, st.id] : prev.filter((x) => x !== st.id),
                        )
                      }
                    />
                  </td>
                  <td className="p-3 font-mono text-xs font-semibold text-primary">{st.studentId}</td>
                  <td className="p-3 font-semibold">{st.nameBn}</td>
                  <td className="p-3">
                    {st.className} ({st.section}) · Roll {st.roll}
                  </td>
                  <td className="p-3 text-xs text-muted-foreground">
                    {st.guardianName} {st.guardianPhone ? `(${st.guardianPhone})` : ""}
                  </td>
                  <td className="p-3">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                      {st.status}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <Button size="icon" variant="ghost" onClick={() => setEditing(st)}>
                      <Pencil />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      onClick={async () => {
                        if (!window.confirm(`Delete student ${st.studentId}?`)) return;
                        await smsApi.del(`/sms/students/${st.id}`);
                        await load();
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function AdminClassesPanel() {
  const [classes, setClasses] = useState<Array<{ id: string; name: string; section: string; academicYear: string; capacity?: number; classTeacherName?: string }>>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; code: string; nameBn: string; nameEn?: string; className: string; fullMarks: number; passMarks: number; teacherName?: string }>>([]);
  const [classForm, setClassForm] = useState({ name: "Class 6", section: "A", academicYear: "2026", capacity: "60", classTeacherName: "" });
  const [subForm, setSubForm] = useState({ code: "101", nameBn: "বাংলা", nameEn: "Bangla", className: "Class 6", fullMarks: "100", passMarks: "33", teacherName: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const [cRes, sRes] = await Promise.all([
        smsApi.get<{ items: typeof classes }>("/sms/classes"),
        smsApi.get<{ items: typeof subjects }>("/sms/subjects"),
      ]);
      setClasses(cRes.items ?? []);
      setSubjects(sRes.items ?? []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load classes.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2"><Users className="h-5 w-5" /> Classes, Sections & Subjects</h2>
        <p className="text-sm text-muted-foreground">Configure grades, sections, capacities, and subject-teacher mappings.</p>
      </div>
      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Add Class / Section</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setErr("");
              try {
                await smsApi.post("/sms/classes", { ...classForm, capacity: Number(classForm.capacity) || 60 });
                setMsg("Class added.");
                await load();
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : "Failed");
              }
            }}
            className="grid gap-3 sm:grid-cols-2"
          >
            <select value={classForm.name} onChange={(e) => setClassForm({ ...classForm, name: e.target.value })} className={inputCls}>
              {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
            </select>
            <input placeholder="Section (A/B)" value={classForm.section} onChange={(e) => setClassForm({ ...classForm, section: e.target.value })} className={inputCls} />
            <input placeholder="Year" value={classForm.academicYear} onChange={(e) => setClassForm({ ...classForm, academicYear: e.target.value })} className={inputCls} />
            <input placeholder="Capacity" type="number" value={classForm.capacity} onChange={(e) => setClassForm({ ...classForm, capacity: e.target.value })} className={inputCls} />
            <input placeholder="Class Teacher Name" value={classForm.classTeacherName} onChange={(e) => setClassForm({ ...classForm, classTeacherName: e.target.value })} className={`${inputCls} sm:col-span-2`} />
            <Button type="submit" size="sm" className="sm:col-span-2"><Plus /> Add Class</Button>
          </form>
          <div className="space-y-2">
            {classes.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-3 text-sm">
                <div className="min-w-0 flex-1">
                  <strong>{c.name} — Section {c.section}</strong> ({c.academicYear})
                  <p className="text-xs text-muted-foreground">Capacity: {c.capacity ?? 60} · {c.classTeacherName || "Unassigned"}</p>
                </div>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/classes/${c.id}`); await load(); }}>
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Add Subject</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setErr("");
              try {
                await smsApi.post("/sms/subjects", { ...subForm, fullMarks: Number(subForm.fullMarks) || 100, passMarks: Number(subForm.passMarks) || 33 });
                setMsg("Subject added.");
                await load();
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : "Failed");
              }
            }}
            className="grid gap-3 sm:grid-cols-2"
          >
            <select value={subForm.className} onChange={(e) => setSubForm({ ...subForm, className: e.target.value })} className={inputCls}>
              {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
            </select>
            <input placeholder="Code (e.g. 101)" value={subForm.code} onChange={(e) => setSubForm({ ...subForm, code: e.target.value })} className={inputCls} />
            <input placeholder="Subject Name (Bn)" value={subForm.nameBn} onChange={(e) => setSubForm({ ...subForm, nameBn: e.target.value })} className={inputCls} />
            <input placeholder="Subject Name (En)" value={subForm.nameEn} onChange={(e) => setSubForm({ ...subForm, nameEn: e.target.value })} className={inputCls} />
            <input placeholder="Full Marks" type="number" value={subForm.fullMarks} onChange={(e) => setSubForm({ ...subForm, fullMarks: e.target.value })} className={inputCls} />
            <input placeholder="Assigned Teacher" value={subForm.teacherName} onChange={(e) => setSubForm({ ...subForm, teacherName: e.target.value })} className={inputCls} />
            <Button type="submit" size="sm" className="sm:col-span-2"><Plus /> Add Subject</Button>
          </form>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {subjects.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-3 text-sm">
                <div className="min-w-0 flex-1">
                  <strong>{s.nameBn}</strong> ({s.code}) · {s.className}
                  <p className="text-xs text-muted-foreground">Marks: {s.fullMarks} · Teacher: {s.teacherName || "—"}</p>
                </div>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/subjects/${s.id}`); await load(); }}>
                  <Trash2 />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
