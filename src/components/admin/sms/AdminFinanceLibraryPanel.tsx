import { useEffect, useState, type FormEvent } from "react";
import { BookOpen, Download, Plus, Printer, RotateCcw, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLASS_OPTIONS } from "@/data/schoolData";
import { downloadCsv, smsApi } from "@/lib/sms-api";

const inputCls = "mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm";

export function AdminFeesPanel() {
  const [structures, setStructures] = useState<Array<{ id: string; className: string; category: string; titleBn: string; amount: number; frequency?: string }>>([]);
  const [payments, setPayments] = useState<Array<{ id: string; receiptNo: string; studentId: string; studentName: string; className?: string; title: string; amountDue: number; amountPaid: number; status: string; paidDate?: string; paymentMethod?: string }>>([]);
  const [sForm, setSForm] = useState({ className: "Class 6", category: "tuition", titleBn: "মাসিক বেতন", amount: "300", frequency: "monthly" });
  const [pForm, setPForm] = useState({ studentId: "", studentName: "", className: "Class 6", title: "মাসিক বেতন", category: "tuition", amountDue: "300", amountPaid: "300", paymentMethod: "cash", transactionRef: "", paidDate: new Date().toISOString().slice(0, 10) });
  const [receipt, setReceipt] = useState<typeof payments[number] | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const [st, pay] = await Promise.all([
        smsApi.get<{ items: typeof structures }>("/sms/fee-structures"),
        smsApi.get<{ items: typeof payments }>("/sms/payments"),
      ]);
      setStructures(st.items ?? []);
      setPayments(pay.items ?? []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load fees.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Fees & Payment Management</h2>
        <p className="text-sm text-muted-foreground">
          Define class fee structures, record school office manual payments, and print official receipts.
        </p>
      </div>
      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      {receipt && (
        <div className="print-sheet rounded-2xl border-2 border-primary bg-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-primary">Alokdia High School — Official Fee Receipt</h3>
              <p className="text-xs text-muted-foreground">Receipt No: {receipt.receiptNo} · Date: {receipt.paidDate}</p>
            </div>
            <div className="no-print flex gap-2">
              <Button size="sm" onClick={() => window.print()}><Printer /> Print Receipt</Button>
              <Button size="sm" variant="outline" onClick={() => setReceipt(null)}>Close</Button>
            </div>
          </div>
          <div className="grid gap-3 rounded-xl bg-muted/40 p-4 text-sm sm:grid-cols-3">
            <p><strong>Student:</strong> {receipt.studentName} ({receipt.studentId})</p>
            <p><strong>Fee:</strong> {receipt.title}</p>
            <p><strong>Paid Amount:</strong> ৳{receipt.amountPaid} (Due: ৳{receipt.amountDue})</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Fee Structures</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await smsApi.post("/sms/fee-structures", { ...sForm, amount: Number(sForm.amount) || 0, academicYear: "2026" });
              setMsg("Fee structure added.");
              await load();
            }}
            className="grid gap-2.5 sm:grid-cols-2"
          >
            <select value={sForm.className} onChange={(e) => setSForm({ ...sForm, className: e.target.value })} className={inputCls}>
              {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.labelEn}</option>)}
            </select>
            <select value={sForm.category} onChange={(e) => setSForm({ ...sForm, category: e.target.value })} className={inputCls}>
              <option value="admission">Admission</option>
              <option value="tuition">Tuition</option>
              <option value="exam">Exam Fee</option>
              <option value="session">Session Fee</option>
              <option value="other">Other</option>
            </select>
            <input required placeholder="Title" value={sForm.titleBn} onChange={(e) => setSForm({ ...sForm, titleBn: e.target.value })} className={inputCls} />
            <input required type="number" placeholder="Amount (BDT)" value={sForm.amount} onChange={(e) => setSForm({ ...sForm, amount: e.target.value })} className={inputCls} />
            <Button type="submit" size="sm" className="sm:col-span-2"><Plus /> Add Fee Structure</Button>
          </form>
          <div className="space-y-2">
            {structures.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-lg border bg-background p-2.5 text-sm">
                <span><strong>{s.className}</strong> · {s.titleBn} — ৳{s.amount}</span>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/fee-structures/${s.id}`); await load(); }}><Trash2 /></Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Record Manual Payment Entry</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setErr("");
              const due = Number(pForm.amountDue) || 0;
              const paid = Number(pForm.amountPaid) || 0;
              const receiptNo = `RCP-${Date.now().toString().slice(-6)}`;
              try {
                await smsApi.post("/sms/payments", {
                  ...pForm,
                  receiptNo,
                  academicYear: "2026",
                  amountDue: due,
                  amountPaid: paid,
                  status: paid >= due ? "paid" : paid > 0 ? "partial" : "due",
                });
                setMsg(`Payment recorded (Receipt: ${receiptNo})`);
                await load();
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : "Failed to save payment.");
              }
            }}
            className="grid gap-2.5 sm:grid-cols-2"
          >
            <input required placeholder="Student ID (STU-2026-...)" value={pForm.studentId} onChange={(e) => setPForm({ ...pForm, studentId: e.target.value })} className={inputCls} />
            <input required placeholder="Student Name" value={pForm.studentName} onChange={(e) => setPForm({ ...pForm, studentName: e.target.value })} className={inputCls} />
            <input required placeholder="Fee Title" value={pForm.title} onChange={(e) => setPForm({ ...pForm, title: e.target.value })} className={inputCls} />
            <input type="date" value={pForm.paidDate} onChange={(e) => setPForm({ ...pForm, paidDate: e.target.value })} className={inputCls} />
            <input required type="number" placeholder="Amount Due" value={pForm.amountDue} onChange={(e) => setPForm({ ...pForm, amountDue: e.target.value })} className={inputCls} />
            <input required type="number" placeholder="Amount Paid" value={pForm.amountPaid} onChange={(e) => setPForm({ ...pForm, amountPaid: e.target.value })} className={inputCls} />
            <Button type="submit" size="sm" className="sm:col-span-2"><Plus /> Save Payment & Receipt</Button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto">
            {payments.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-2.5 text-xs">
                <div className="min-w-0 flex-1 break-words">
                  <strong>{p.studentName}</strong> ({p.receiptNo}) · ৳{p.amountPaid}/৳{p.amountDue} [{p.status}]
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => setReceipt(p)}>Receipt</Button>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/payments/${p.id}`); await load(); }}><Trash2 /></Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AdminLibraryPanel() {
  const [books, setBooks] = useState<Array<{ id: string; bookId: string; title: string; author: string; category: string; totalCopies: number; availableCopies: number }>>([]);
  const [issues, setIssues] = useState<Array<{ id: string; bookId: string; bookTitle: string; borrowerName: string; borrowerId: string; dueDate: string; status: string; fineAmount?: number }>>([]);
  const [bForm, setBForm] = useState({ bookId: "", title: "", author: "", category: "সাহিত্য", shelf: "A-1", totalCopies: "5" });
  const [iForm, setIForm] = useState({ bookId: "", borrowerId: "", borrowerName: "", dueDate: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      const [b, i] = await Promise.all([
        smsApi.get<{ items: typeof books }>("/sms/books"),
        smsApi.get<{ items: typeof issues }>("/sms/book-issues"),
      ]);
      setBooks(b.items ?? []);
      setIssues(i.items ?? []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load library.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold flex items-center gap-2"><BookOpen className="h-5 w-5" /> Library Management</h2>
        <p className="text-sm text-muted-foreground">Manage book inventory, issue books, and process returns with fine tracking.</p>
      </div>
      {(msg || err) && (
        <p className={`rounded-lg border px-4 py-2 text-sm font-semibold ${err ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-primary/30 bg-primary/10 text-primary"}`}>
          {err || msg}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Add Book to Catalogue</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setErr("");
              const copies = Math.max(1, Number(bForm.totalCopies) || 1);
              try {
                await smsApi.post("/sms/books", { ...bForm, totalCopies: copies, availableCopies: copies });
                setMsg("Book added.");
                setBForm({ ...bForm, bookId: "", title: "", author: "" });
                await load();
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : "Failed");
              }
            }}
            className="grid gap-2.5 sm:grid-cols-2"
          >
            <input required placeholder="Book ID (LIB-105)" value={bForm.bookId} onChange={(e) => setBForm({ ...bForm, bookId: e.target.value })} className={inputCls} />
            <input required placeholder="Title" value={bForm.title} onChange={(e) => setBForm({ ...bForm, title: e.target.value })} className={inputCls} />
            <input required placeholder="Author" value={bForm.author} onChange={(e) => setBForm({ ...bForm, author: e.target.value })} className={inputCls} />
            <input placeholder="Category" value={bForm.category} onChange={(e) => setBForm({ ...bForm, category: e.target.value })} className={inputCls} />
            <input placeholder="Shelf" value={bForm.shelf} onChange={(e) => setBForm({ ...bForm, shelf: e.target.value })} className={inputCls} />
            <input type="number" placeholder="Copies" value={bForm.totalCopies} onChange={(e) => setBForm({ ...bForm, totalCopies: e.target.value })} className={inputCls} />
            <Button type="submit" size="sm" className="sm:col-span-2"><Plus /> Add Book</Button>
          </form>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {books.map((b) => (
              <div key={b.id} className="flex items-center justify-between rounded-lg border bg-background p-2.5 text-xs">
                <span><strong>{b.title}</strong> ({b.bookId}) — {b.availableCopies}/{b.totalCopies} avail.</span>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/books/${b.id}`); await load(); }}><Trash2 /></Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Issue & Return Books</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setErr("");
              try {
                await smsApi.post("/sms/book-issues", iForm);
                setMsg("Book issued.");
                setIForm({ bookId: "", borrowerId: "", borrowerName: "", dueDate: "" });
                await load();
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : "Issue failed.");
              }
            }}
            className="grid gap-2.5 sm:grid-cols-2"
          >
            <input required placeholder="Book ID" value={iForm.bookId} onChange={(e) => setIForm({ ...iForm, bookId: e.target.value })} className={inputCls} />
            <input required placeholder="Borrower ID (Student/Teacher)" value={iForm.borrowerId} onChange={(e) => setIForm({ ...iForm, borrowerId: e.target.value })} className={inputCls} />
            <input required placeholder="Borrower Name" value={iForm.borrowerName} onChange={(e) => setIForm({ ...iForm, borrowerName: e.target.value })} className={inputCls} />
            <input required type="date" value={iForm.dueDate} onChange={(e) => setIForm({ ...iForm, dueDate: e.target.value })} className={inputCls} />
            <Button type="submit" size="sm" className="sm:col-span-2">Issue Book</Button>
          </form>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {issues.map((iss) => (
              <div key={iss.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-2.5 text-xs">
                <div className="min-w-0 flex-1 break-words">
                  <strong>{iss.bookTitle}</strong> → {iss.borrowerName} ({iss.borrowerId})
                  <p className="text-muted-foreground">Due: {iss.dueDate} · Status: {iss.status}</p>
                </div>
                {iss.status === "issued" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      const fine = Number(window.prompt("Fine amount (0 if none):", "0") ?? "0") || 0;
                      await smsApi.post(`/sms/book-issues/${iss.id}/return`, { status: "returned", fineAmount: fine });
                      await load();
                    }}
                  >
                    <RotateCcw /> Return
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AdminReportsPanel() {
  const [busy, setBusy] = useState(false);

  async function exportReport(kind: "students" | "teachers" | "admissions" | "payments" | "attendance" | "books") {
    setBusy(true);
    try {
      const res = await smsApi.get<{ items: Array<Record<string, unknown>> }>(`/sms/${kind}`);
      const items = res.items ?? [];
      if (!items.length) {
        window.alert("No records available to export.");
        return;
      }
      const headers = Object.keys(items[0]!).filter((k) => k !== "academicHistory" && k !== "documents" && k !== "history" && k !== "photo");
      const rows = items.map((row) => headers.map((h) => String(row[h] ?? "")));
      downloadCsv(`alokdia-${kind}-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    } finally {
      setBusy(false);
    }
  }

  const cards = [
    { kind: "students" as const, title: "Student Directory Report", desc: "Export all student IDs, classes, sections, rolls, and guardian contacts." },
    { kind: "teachers" as const, title: "Teachers & Staff Report", desc: "Export faculty designations, departments, and status." },
    { kind: "admissions" as const, title: "Admissions Report", desc: "Export online applications, review status, and enrollment IDs." },
    { kind: "attendance" as const, title: "Attendance Report", desc: "Export recorded daily attendance logs." },
    { kind: "payments" as const, title: "Fee Collection & Due Report", desc: "Export fee receipts, paid amounts, and remaining dues." },
    { kind: "books" as const, title: "Library Catalogue Report", desc: "Export books inventory and available copies." },
  ];

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Reports & Exports (CSV / Print)</h2>
          <p className="text-sm text-muted-foreground">Download CSV spreadsheets or print formatted management reports.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => window.print()}><Printer /> Print Page</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.kind} className="rounded-2xl border bg-card p-5 space-y-3">
            <h3 className="font-bold text-primary">{c.title}</h3>
            <p className="text-xs text-muted-foreground">{c.desc}</p>
            <Button size="sm" disabled={busy} onClick={() => void exportReport(c.kind)}>
              <Download /> Export CSV
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AdminInquiriesNotificationsPanel() {
  const [inquiries, setInquiries] = useState<Array<{ id: string; type: string; name: string; email?: string; subject: string; message: string; status: string; reply?: string }>>([]);
  const [notifications, setNotifications] = useState<Array<{ id: string; titleBn: string; category: string; targetRole: string; createdAt?: string }>>([]);
  const [nForm, setNForm] = useState({ titleBn: "", messageBn: "", category: "notice", targetRole: "all" });
  const [msg, setMsg] = useState("");

  const load = async () => {
    const [inq, not] = await Promise.all([
      smsApi.get<{ items: typeof inquiries }>("/sms/inquiries"),
      smsApi.get<{ items: typeof notifications }>("/sms/notifications"),
    ]);
    setInquiries(inq.items ?? []);
    setNotifications(not.items ?? []);
  };

  useEffect(() => {
    void load();
  }, []);

  async function sendNotif(e: FormEvent) {
    e.preventDefault();
    await smsApi.post("/sms/notifications", nForm);
    setMsg("In-app notification broadcast sent.");
    setNForm({ ...nForm, titleBn: "", messageBn: "" });
    await load();
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Inquiries & In-App Notifications</h2>
        <p className="text-sm text-muted-foreground">Respond to visitor/parent messages and broadcast portal notifications.</p>
      </div>
      {msg && <p className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">{msg}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5 space-y-4">
          <h3 className="font-bold">Send In-App Notification</h3>
          <form onSubmit={sendNotif} className="space-y-3">
            <input required placeholder="Notification Title" value={nForm.titleBn} onChange={(e) => setNForm({ ...nForm, titleBn: e.target.value })} className={inputCls} />
            <div className="grid grid-cols-2 gap-2">
              <select value={nForm.category} onChange={(e) => setNForm({ ...nForm, category: e.target.value })} className={inputCls}>
                <option value="notice">Notice</option>
                <option value="result">Result</option>
                <option value="admission">Admission</option>
                <option value="attendance">Attendance</option>
                <option value="fee">Fee Reminder</option>
              </select>
              <select value={nForm.targetRole} onChange={(e) => setNForm({ ...nForm, targetRole: e.target.value })} className={inputCls}>
                <option value="all">All Portal Users</option>
                <option value="teacher">Teachers</option>
                <option value="student">Students</option>
                <option value="parent">Parents</option>
              </select>
            </div>
            <textarea required rows={3} placeholder="Message" value={nForm.messageBn} onChange={(e) => setNForm({ ...nForm, messageBn: e.target.value })} className={inputCls} />
            <Button type="submit" size="sm"><Send /> Send Notification</Button>
          </form>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {notifications.map((n) => (
              <div key={n.id} className="flex items-center justify-between rounded-lg border bg-background p-2.5 text-xs">
                <span>[{n.targetRole}] <strong>{n.titleBn}</strong></span>
                <Button size="icon" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/notifications/${n.id}`); await load(); }}><Trash2 /></Button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 space-y-3">
          <h3 className="font-bold">Contact & Parent Inquiries ({inquiries.length})</h3>
          <div className="space-y-2.5 max-h-96 overflow-y-auto">
            {inquiries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No inquiries received yet.</p>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="rounded-xl border bg-background p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <strong>{inq.subject}</strong>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 font-bold text-primary">{inq.status}</span>
                  </div>
                  <p className="text-muted-foreground">From: {inq.name} ({inq.type})</p>
                  <p>{inq.message}</p>
                  {inq.reply && <p className="rounded bg-muted p-2 text-primary"><strong>Reply:</strong> {inq.reply}</p>}
                  <div className="flex gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        const reply = window.prompt("Enter reply:", inq.reply ?? "");
                        if (reply === null) return;
                        await smsApi.patch(`/sms/inquiries/${inq.id}`, { status: "replied", reply });
                        await load();
                      }}
                    >
                      Reply
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={async () => { await smsApi.del(`/sms/inquiries/${inq.id}`); await load(); }}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
