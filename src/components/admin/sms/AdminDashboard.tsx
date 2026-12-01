import { useEffect, useState } from "react";
import {
  Activity,
  Banknote,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  Inbox,
  RefreshCw,
  School,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { smsApi } from "@/lib/sms-api";

type DashboardResponse = {
  stats: {
    totalStudents: number;
    activeStudents: number;
    totalTeachers: number;
    totalClasses: number;
    pendingAdmissions: number;
    todayPresent: number;
    todayAttendanceTotal: number;
    totalCollected: number;
    totalDue: number;
    openInquiries: number;
    issuedBooks: number;
  };
  upcomingExams: Array<{ id: string; titleBn: string; className: string; startDate?: string; status: string }>;
  recentAudits: Array<{ id: string; actorUsername: string; action: string; resource: string; summary: string; createdAt: string }>;
};

export function AdminDashboard({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await smsApi.get<DashboardResponse>("/sms/dashboard");
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const stats = data?.stats;
  const attendanceRate =
    stats && stats.todayAttendanceTotal > 0
      ? `${Math.round((stats.todayPresent / stats.todayAttendanceTotal) * 100)}%`
      : "—";

  const cards = [
    { label: "Active Students", value: stats?.activeStudents ?? 0, sub: `${stats?.totalStudents ?? 0} total`, icon: GraduationCap, tab: "sms_students" },
    { label: "Teachers & Staff", value: stats?.totalTeachers ?? 0, sub: "Directory profiles", icon: Users, tab: "sms_teachers" },
    { label: "Classes", value: stats?.totalClasses ?? 0, sub: "Configured sections", icon: School, tab: "sms_classes" },
    { label: "Today's Attendance", value: attendanceRate, sub: `${stats?.todayPresent ?? 0}/${stats?.todayAttendanceTotal ?? 0} present`, icon: CalendarCheck, tab: "sms_attendance" },
    { label: "Pending Admissions", value: stats?.pendingAdmissions ?? 0, sub: "Awaiting review", icon: UserCheck, tab: "sms_admissions" },
    { label: "Fees Collected", value: `৳${(stats?.totalCollected ?? 0).toLocaleString()}`, sub: `Due: ৳${(stats?.totalDue ?? 0).toLocaleString()}`, icon: Banknote, tab: "sms_fees" },
    { label: "Issued Books", value: stats?.issuedBooks ?? 0, sub: "Library active loans", icon: BookOpen, tab: "sms_library" },
    { label: "Open Inquiries", value: stats?.openInquiries ?? 0, sub: "Contact & parent inbox", icon: Inbox, tab: "sms_inquiries" },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">School Operations Dashboard</h2>
          <p className="text-sm text-muted-foreground">
            Live overview of students, teachers, attendance, admissions, exams, and fee collection.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className={loading ? "animate-spin" : ""} /> Refresh
        </Button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={() => onNavigate(c.tab)}
              className="rounded-2xl border bg-card p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">{c.label}</span>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-foreground">{c.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{c.sub}</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <h3 className="font-bold text-primary">Upcoming / Active Exams</h3>
          <div className="mt-3 space-y-2.5">
            {(data?.upcomingExams ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No upcoming exams scheduled.</p>
            ) : (
              data?.upcomingExams.map((ex) => (
                <div key={ex.id} className="flex items-center justify-between rounded-xl border bg-background p-3 text-sm">
                  <div>
                    <p className="font-semibold">{ex.titleBn}</p>
                    <p className="text-xs text-muted-foreground">
                      {ex.className} {ex.startDate ? `· Starts ${ex.startDate}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                    {ex.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5">
          <h3 className="flex items-center gap-2 font-bold text-primary">
            <Activity className="h-4 w-4" /> Recent Activity
          </h3>
          <div className="mt-3 space-y-2">
            {(data?.recentAudits ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
            ) : (
              data?.recentAudits.map((log) => (
                <div key={log.id} className="rounded-xl border bg-background px-3 py-2 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span>
                      {log.actorUsername} · <span className="text-primary">{log.action}</span> ({log.resource})
                    </span>
                    <span className="text-muted-foreground">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : ""}
                    </span>
                  </div>
                  <p className="mt-0.5 text-muted-foreground">{log.summary}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
