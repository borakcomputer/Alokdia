import { useEffect, useState, type FormEvent } from "react";
import { Download, History, Plus, Shield, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type AdminUser } from "@/components/admin/AdminLogin";
import { smsApi } from "@/lib/sms-api";

const inputCls = "mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm";

const PERMISSION_KEYS = [
  "cms",
  "teachers",
  "students",
  "classes",
  "admissions",
  "attendance",
  "exams",
  "routines",
  "fees",
  "library",
  "inquiries",
  "users",
];

export function AdminUsersManagementPanel({ currentUser }: { currentUser: AdminUser }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "teacher" as AdminUser["role"],
    displayName: "",
    linkedTeacherId: "",
    linkedStudentId: "",
    linkedStudentIds: "",
    permissions: ["cms", "teachers", "students", "admissions", "attendance", "exams", "routines"],
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const res = await smsApi.get<{ users: AdminUser[] }>("/sms/users");
      setUsers(res.users ?? []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load user accounts.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  async function createUser(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    try {
      await smsApi.post("/sms/users", {
        ...form,
        linkedStudentIds: form.linkedStudentIds
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setMsg(`Created ${form.role} account "${form.username}".`);
      setForm({ ...form, username: "", password: "", displayName: "", linkedTeacherId: "", linkedStudentId: "", linkedStudentIds: "" });
      await load();
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Failed to create user.");
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2"><Shield className="h-5 w-5" /> Users, Portals & Permissions</h2>
        <p className="text-sm text-muted-foreground">
          Create and manage Teacher, Student, Parent, and Admin accounts with role-based permissions.
        </p>
      </div>
      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      <form onSubmit={createUser} className="rounded-2xl border bg-card p-5 space-y-4">
        <h3 className="font-bold">Create Portal / Staff Account</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs font-semibold">
            Username *
            <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="teacher.rahim" className={inputCls} />
          </label>
          <label className="text-xs font-semibold">
            Password (8+ chars) *
            <input required minLength={8} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputCls} />
          </label>
          <label className="text-xs font-semibold">
            Role *
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as AdminUser["role"] })} className={inputCls}>
              <option value="teacher">Teacher Portal</option>
              <option value="student">Student Portal</option>
              <option value="parent">Parent/Guardian Portal</option>
              {currentUser.role === "superadmin" && <option value="admin">Admin</option>}
            </select>
          </label>
          <label className="text-xs font-semibold">
            Display Name
            <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} className={inputCls} />
          </label>
          {form.role === "teacher" && (
            <label className="text-xs font-semibold">
              Linked Teacher ID (e.g. T-001)
              <input value={form.linkedTeacherId} onChange={(e) => setForm({ ...form, linkedTeacherId: e.target.value })} className={inputCls} />
            </label>
          )}
          {form.role === "student" && (
            <label className="text-xs font-semibold">
              Linked Student ID (e.g. STU-2026-0001)
              <input value={form.linkedStudentId} onChange={(e) => setForm({ ...form, linkedStudentId: e.target.value })} className={inputCls} />
            </label>
          )}
          {form.role === "parent" && (
            <label className="text-xs font-semibold sm:col-span-2">
              Linked Child Student IDs (comma-separated)
              <input value={form.linkedStudentIds} onChange={(e) => setForm({ ...form, linkedStudentIds: e.target.value })} placeholder="STU-2026-0001, STU-2026-0002" className={inputCls} />
            </label>
          )}
        </div>
        {form.role === "admin" && (
          <div>
            <p className="text-xs font-semibold mb-1">Admin Module Permissions</p>
            <div className="flex flex-wrap gap-2">
              {PERMISSION_KEYS.map((p) => (
                <label key={p} className="flex items-center gap-1 rounded border bg-background px-2 py-1 text-xs">
                  <input
                    type="checkbox"
                    checked={form.permissions.includes(p)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        permissions: e.target.checked
                          ? [...prev.permissions, p]
                          : prev.permissions.filter((x) => x !== p),
                      }))
                    }
                  />
                  {p}
                </label>
              ))}
            </div>
          </div>
        )}
        <Button type="submit" size="sm"><Plus /> Create Account</Button>
      </form>

      <div className="space-y-2">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 text-sm">
            <div>
              <p className="font-bold">{u.displayName || u.username} <span className="font-mono text-xs text-muted-foreground">(@{u.username})</span></p>
              <p className="text-xs text-muted-foreground">
                Role: <strong className="uppercase text-primary">{u.role}</strong> · Status: {u.status}
                {u.linkedTeacherId ? ` · Teacher: ${u.linkedTeacherId}` : ""}
                {u.linkedStudentId ? ` · Student: ${u.linkedStudentId}` : ""}
                {u.linkedStudentIds?.length ? ` · Children: ${u.linkedStudentIds.join(", ")}` : ""}
              </p>
            </div>
            {u.role !== "superadmin" && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const nextStatus = u.status === "active" ? "disabled" : "active";
                    await smsApi.patch(`/sms/users/${u.id}`, { status: nextStatus });
                    await load();
                  }}
                >
                  {u.status === "active" ? "Disable" : "Activate"}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-destructive"
                  onClick={async () => {
                    if (!window.confirm(`Delete account "${u.username}"?`)) return;
                    await smsApi.del(`/sms/users/${u.id}`);
                    await load();
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function AdminAuditLogsPanel() {
  const [logs, setLogs] = useState<Array<{ id: string; actorUsername: string; actorRole: string; action: string; resource: string; summary: string; createdAt: string }>>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    smsApi
      .get<{ items: typeof logs }>("/sms/audit-logs")
      .then((res) => setLogs(res.items ?? []))
      .catch((e) => setErr(e instanceof Error ? e.message : "Failed to load audit logs."));
  }, []);

  async function downloadFullBackup() {
    const data = await smsApi.get<Record<string, unknown>>("/sms/backup");
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `alokdia-full-db-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2"><History className="h-5 w-5" /> Audit Logs & Database Backup</h2>
          <p className="text-sm text-muted-foreground">Security trail of all create, update, delete, enrollment, marks, and publication actions.</p>
        </div>
        <Button size="sm" onClick={() => void downloadFullBackup()}>
          <Download /> Download Full MongoDB Backup
        </Button>
      </div>
      {err && <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">{err}</p>}
      <div className="space-y-2 max-h-[520px] overflow-y-auto">
        {logs.map((log) => (
          <div key={log.id} className="rounded-xl border bg-card px-4 py-3 text-xs">
            <div className="flex flex-wrap justify-between gap-2 font-semibold">
              <span>{log.actorUsername} ({log.actorRole}) · <span className="uppercase text-primary">{log.action}</span> [{log.resource}]</span>
              <span className="text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
            <p className="mt-1 text-muted-foreground">{log.summary}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
