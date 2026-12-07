import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  GraduationCap,
  IdCard,
  MapPin,
  Phone,
  Printer,
  Search,
  Send,
  UserRoundCheck,
} from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { LinkStrip } from "@/components/layout/LinkStrip";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { TopBar } from "@/components/layout/TopBar";
import { leaders as defaultLeaders } from "@/data/leaders";
import { CLASS_OPTIONS } from "@/data/schoolData";
import { SCHOOL } from "@/data/site";
import { fileToDataUrl, useCollection } from "@/lib/admin-store";
import { DATABASE_API } from "@/lib/database-api";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/admission")({
  head: () => ({
    meta: [
      { title: "ভর্তি ও অনলাইন আবেদন | আলোকদিয়া উচ্চ বিদ্যালয়" },
      {
        name: "description",
        content: "আলোকদিয়া উচ্চ বিদ্যালয়ের ভর্তি তথ্য, অনলাইন আবেদন এবং আবেদনের অবস্থা যাচাই।",
      },
    ],
  }),
  component: AdmissionPage,
});

type TrackedApplication = {
  applicationId: string;
  academicYear: string;
  applyingClass: string;
  studentNameBn: string;
  studentNameEn?: string;
  guardianName: string;
  status: string;
  remarks?: string;
  enrolledStudentId?: string;
  createdAt?: string;
};

const STATUS_BADGE: Record<string, { bn: string; en: string; cls: string }> = {
  pending: { bn: "অপেক্ষমাণ (Pending)", en: "Pending Review", cls: "bg-amber-500/15 text-amber-700" },
  reviewed: { bn: "যাচাইকৃত (Reviewed)", en: "Reviewed", cls: "bg-blue-500/15 text-blue-700" },
  approved: { bn: "অনুমোদিত (Approved)", en: "Approved", cls: "bg-emerald-500/15 text-emerald-700" },
  rejected: { bn: "বাতিল (Rejected)", en: "Rejected", cls: "bg-destructive/15 text-destructive" },
};

function AdmissionPage() {
  const leaders = useCollection("leaders", defaultLeaders);
  const { t, localized } = useLanguage();

  const [tab, setTab] = useState<"apply" | "track">("apply");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedSlip, setSubmittedSlip] = useState<{
    applicationId: string;
    studentNameBn: string;
    applyingClass: string;
    academicYear: string;
    guardianName: string;
    guardianPhone: string;
  } | null>(null);
  const [photoData, setPhotoData] = useState("");

  const [trackId, setTrackId] = useState("");
  const [trackPhone, setTrackPhone] = useState("");
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState("");
  const [tracked, setTracked] = useState<TrackedApplication | null>(null);

  const documents = [
    { icon: FileCheck2, text: "শিক্ষার্থীর জন্মনিবন্ধনের অনুলিপি" },
    { icon: IdCard, text: "শিক্ষার্থী ও অভিভাবকের পরিচয়পত্রের অনুলিপি" },
    { icon: BookOpenCheck, text: "আগের বিদ্যালয়ের ছাড়পত্র ও ফলাফলের কাগজ (প্রযোজ্য হলে)" },
    { icon: UserRoundCheck, text: "শিক্ষার্থীর সাম্প্রতিক পাসপোর্ট সাইজের ছবি" },
    { icon: ClipboardList, text: "বিদ্যালয় থেকে সংগ্রহ করা পূরণকৃত ভর্তি ফরম" },
  ];
  const steps = [
    {
      icon: Phone,
      number: "০১",
      title: "অনলাইন আবেদন বা অফিস যোগাযোগ",
      text: "নিচের অনলাইন ফরম পূরণ করে Application ID সংগ্রহ করুন অথবা বিদ্যালয় অফিসে যোগাযোগ করুন।",
    },
    {
      icon: ClipboardList,
      number: "০২",
      title: "কাগজপত্র যাচাই",
      text: "জন্মনিবন্ধন, ছবি ও পূর্ববর্তী বিদ্যালয়ের কাগজপত্রসহ নির্ধারিত তারিখে বিদ্যালয়ে উপস্থিত হোন।",
    },
    {
      icon: GraduationCap,
      number: "০৩",
      title: "অনুমোদন ও ভর্তি নিশ্চিতকরণ",
      text: "প্রশাসনিক অনুমোদনের পর আপনার Student ID তৈরি হবে এবং শ্রেণিতে ভর্তি সম্পন্ন হবে।",
    },
  ];

  async function handlePhotoChange(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setSubmitError(localized("কেবল JPEG, PNG বা WebP ছবি আপলোড করুন।", "Please upload JPEG, PNG, or WebP image."));
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file, 600, 0.8);
      setPhotoData(dataUrl);
      setSubmitError("");
    } catch {
      setSubmitError(localized("ছবিটি প্রসেস করা যায়নি।", "Could not process image."));
    }
  }

  async function submitApplication(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    const fd = new FormData(e.currentTarget);
    const payload = {
      academicYear: String(fd.get("academicYear") ?? "2026"),
      applyingClass: String(fd.get("applyingClass") ?? ""),
      group: String(fd.get("group") ?? ""),
      studentNameBn: String(fd.get("studentNameBn") ?? ""),
      studentNameEn: String(fd.get("studentNameEn") ?? ""),
      dob: String(fd.get("dob") ?? ""),
      gender: String(fd.get("gender") ?? ""),
      birthRegNo: String(fd.get("birthRegNo") ?? ""),
      previousSchool: String(fd.get("previousSchool") ?? ""),
      previousClass: String(fd.get("previousClass") ?? ""),
      guardianName: String(fd.get("guardianName") ?? ""),
      guardianRelation: String(fd.get("guardianRelation") ?? "Parent"),
      guardianPhone: String(fd.get("guardianPhone") ?? ""),
      guardianEmail: String(fd.get("guardianEmail") ?? ""),
      address: String(fd.get("address") ?? ""),
      photo: photoData,
    };

    try {
      const res = await fetch(`${DATABASE_API}/public/admissions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "আবেদন জমা দিতে ব্যর্থ হয়েছে।");
      setSubmittedSlip({
        applicationId: data.applicationId,
        studentNameBn: payload.studentNameBn,
        applyingClass: payload.applyingClass,
        academicYear: payload.academicYear,
        guardianName: payload.guardianName,
        guardianPhone: payload.guardianPhone,
      });
      setTrackId(data.applicationId);
      setTrackPhone(payload.guardianPhone);
      e.currentTarget.reset();
      setPhotoData("");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "আবেদন জমা দিতে ব্যর্থ হয়েছে।");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(e: FormEvent) {
    e.preventDefault();
    setTracking(true);
    setTrackError("");
    setTracked(null);
    try {
      const params = new URLSearchParams({
        applicationId: trackId.trim().toUpperCase(),
        phone: trackPhone.trim(),
      });
      const res = await fetch(`${DATABASE_API}/public/admissions/track?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "আবেদন খুঁজে পাওয়া যায়নি।");
      setTracked(data.application);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : "আবেদন খুঁজে পাওয়া যায়নি।");
    } finally {
      setTracking(false);
    }
  }

  const inputCls =
    "mt-1 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary";

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-background font-sans">
      <TopBar />
      <SiteHeader leaders={leaders} />
      <LinkStrip />

      <main>
        <section className="no-print relative overflow-hidden bg-navbar px-4 py-10 text-topbar-foreground sm:py-16 md:py-20">
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px)] [background-size:18px_18px]" />
          <div className="relative mx-auto max-w-7xl">
            <p className="text-xs sm:text-sm font-semibold text-accent">{t("ভর্তি")}</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-4xl md:text-5xl">{t("নতুন শিক্ষাবর্ষে ভর্তি")}</h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base opacity-85">
              {t("আলোকদিয়া উচ্চ বিদ্যালয়ে অনলাইনে ভর্তির আবেদন করুন, আবেদনের অবস্থা যাচাই করুন এবং প্রয়োজনীয় তথ্য জানুন।")}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#apply"
                onClick={() => setTab("apply")}
                className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground shadow"
              >
                {localized("অনলাইন আবেদন ফরম", "Online Application Form")}
              </a>
              <a
                href="#apply"
                onClick={() => setTab("track")}
                className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                {localized("আবেদন স্ট্যাটাস দেখুন", "Track Application Status")}
              </a>
            </div>
          </div>
        </section>

        {/* Online Admission Application & Tracking Section */}
        <section id="apply" className="dashboard-surface px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-5xl">
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-secondary">
                  {localized("অনলাইন ভর্তি পোর্টাল", "Online Admission Portal")}
                </p>
                <h2 className="mt-1 text-3xl font-bold text-primary">
                  {tab === "apply"
                    ? localized("অনলাইন ভর্তি আবেদন ফরম", "Online Admission Application")
                    : localized("ভর্তি আবেদনের অবস্থা যাচাই", "Track Admission Status")}
                </h2>
              </div>
              <div className="flex rounded-xl bg-muted p-1">
                <button
                  type="button"
                  onClick={() => setTab("apply")}
                  className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                    tab === "apply" ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {localized("নতুন আবেদন", "Apply Online")}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("track")}
                  className={`rounded-lg px-4 py-2 text-sm font-bold transition ${
                    tab === "track" ? "bg-card text-primary shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {localized("স্ট্যাটাস ট্র্যাক", "Track Status")}
                </button>
              </div>
            </div>

            {tab === "apply" ? (
              submittedSlip ? (
                <div className="dashboard-panel dashboard-panel-accent print-sheet p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500/15 text-emerald-700">
                        <CheckCircle2 className="h-7 w-7" />
                      </span>
                      <div>
                        <h3 className="text-2xl font-bold text-primary">
                          {localized("আবেদন সফলভাবে জমা হয়েছে!", "Application Submitted Successfully!")}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {localized("নিচের Application ID সংরক্ষণ করুন এবং প্রিন্ট করে রাখুন।", "Please save and print your Application ID below.")}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="no-print inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                    >
                      <Printer className="h-4 w-4" />
                      {localized("স্লিপ প্রিন্ট", "Print Slip")}
                    </button>
                  </div>

                  <div className="mt-6 grid gap-4 rounded-2xl border bg-muted/40 p-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Application ID</p>
                      <p className="text-xl font-extrabold text-secondary">{submittedSlip.applicationId}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{localized("শিক্ষাবর্ষ ও শ্রেণি", "Year & Class")}</p>
                      <p className="font-bold">
                        {submittedSlip.applyingClass} ({submittedSlip.academicYear})
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{localized("শিক্ষার্থীর নাম", "Student Name")}</p>
                      <p className="font-bold">{submittedSlip.studentNameBn}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{localized("অভিভাবক ও ফোন", "Guardian & Phone")}</p>
                      <p className="font-bold">
                        {submittedSlip.guardianName} ({submittedSlip.guardianPhone})
                      </p>
                    </div>
                  </div>

                  <div className="no-print mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setTab("track")}
                      className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
                    >
                      {localized("এখনই স্ট্যাটাস দেখুন", "Check Status Now")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmittedSlip(null)}
                      className="rounded-full border px-5 py-2.5 text-sm font-semibold"
                    >
                      {localized("আরেকটি আবেদন করুন", "Submit Another Application")}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitApplication} className="dashboard-panel dashboard-panel-accent p-6 sm:p-8 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="text-sm font-semibold">
                      {localized("শিক্ষাবর্ষ *", "Academic Year *")}
                      <input name="academicYear" defaultValue="2026" required className={inputCls} />
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("ভর্তিচ্ছু শ্রেণি *", "Applying Class *")}
                      <select name="applyingClass" required className={inputCls}>
                        <option value="">{localized("নির্বাচন করুন", "Select Class")}</option>
                        {CLASS_OPTIONS.map((c) => (
                          <option key={c.value} value={c.value}>
                            {localized(c.labelBn, c.labelEn)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("বিভাগ (৯ম–১০ম হলে)", "Group (Class 9-10)")}
                      <select name="group" className={inputCls}>
                        <option value="">{localized("প্রযোজ্য নয় / সাধারণ", "General / N/A")}</option>
                        <option value="Science">{localized("বিজ্ঞান", "Science")}</option>
                        <option value="Humanities">{localized("মানবিক", "Humanities")}</option>
                        <option value="Business Studies">{localized("ব্যবসায় শিক্ষা", "Business Studies")}</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-semibold">
                      {localized("শিক্ষার্থীর নাম (বাংলায়) *", "Student Name (Bangla) *")}
                      <input name="studentNameBn" required placeholder="যেমন: মোঃ রাফি আহমেদ" className={inputCls} />
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("শিক্ষার্থীর নাম (ইংরেজিতে)", "Student Name (English)")}
                      <input name="studentNameEn" placeholder="e.g. Md. Rafi Ahmed" className={inputCls} />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="text-sm font-semibold">
                      {localized("জন্ম তারিখ", "Date of Birth")}
                      <input name="dob" type="date" className={inputCls} />
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("লিঙ্গ", "Gender")}
                      <select name="gender" className={inputCls}>
                        <option value="Male">{localized("ছাত্র (Male)", "Male")}</option>
                        <option value="Female">{localized("ছাত্রী (Female)", "Female")}</option>
                      </select>
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("জন্মনিবন্ধন নম্বর", "Birth Registration No.")}
                      <input name="birthRegNo" placeholder="17-digit number" className={inputCls} />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-semibold">
                      {localized("পূর্ববর্তী বিদ্যালয়ের নাম", "Previous School Name")}
                      <input name="previousSchool" className={inputCls} />
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("পূর্ববর্তী শ্রেণি", "Previous Class")}
                      <input name="previousClass" placeholder="e.g. Class 5" className={inputCls} />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="text-sm font-semibold">
                      {localized("অভিভাবকের নাম *", "Guardian Name *")}
                      <input name="guardianName" required className={inputCls} />
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("সম্পর্ক", "Relation")}
                      <select name="guardianRelation" className={inputCls}>
                        <option value="Father">{localized("পিতা", "Father")}</option>
                        <option value="Mother">{localized("মাতা", "Mother")}</option>
                        <option value="Guardian">{localized("আইনগত অভিভাবক", "Guardian")}</option>
                      </select>
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("মোবাইল নম্বর *", "Guardian Phone *")}
                      <input name="guardianPhone" required placeholder="01XXXXXXXXX" className={inputCls} />
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("ইমেইল (ঐচ্ছিক)", "Email (Optional)")}
                      <input name="guardianEmail" type="email" className={inputCls} />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-semibold">
                      {localized("বর্তমান ঠিকানা", "Present Address")}
                      <input name="address" placeholder={localized("গ্রাম, ইউনিয়ন, উপজেলা, জেলা", "Village, Union, Upazila, District")} className={inputCls} />
                    </label>
                    <label className="text-sm font-semibold">
                      {localized("শিক্ষার্থীর ছবি (ঐচ্ছিক, JPEG/PNG)", "Student Photo (Optional, JPEG/PNG)")}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void handlePhotoChange(e.target.files?.[0])}
                        className={inputCls}
                      />
                    </label>
                  </div>

                  {submitError && (
                    <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-bold text-primary-foreground shadow-card hover:bg-primary/90 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? localized("জমা হচ্ছে...", "Submitting...") : localized("আবেদন জমা দিন", "Submit Application")}
                  </button>
                </form>
              )
            ) : (
              <div className="dashboard-panel dashboard-panel-accent p-6 sm:p-8 space-y-6">
                <form onSubmit={handleTrack} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                  <label className="text-sm font-semibold">
                    {localized("আবেদন নম্বর (Application ID)", "Application ID")}
                    <input
                      required
                      value={trackId}
                      onChange={(e) => setTrackId(e.target.value)}
                      placeholder="AHS-2026-XXXXXX"
                      className={inputCls}
                    />
                  </label>
                  <label className="text-sm font-semibold">
                    {localized("অভিভাবকের মোবাইল নম্বর", "Guardian Phone Number")}
                    <input
                      required
                      value={trackPhone}
                      onChange={(e) => setTrackPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className={inputCls}
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={tracking}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground"
                  >
                    <Search className="h-4 w-4" />
                    {tracking ? localized("খুঁজছে...", "Checking...") : localized("যাচাই করুন", "Track")}
                  </button>
                </form>

                {trackError && (
                  <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">
                    {trackError}
                  </p>
                )}

                {tracked && (
                  <div className="rounded-2xl border bg-muted/40 p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Application ID</p>
                        <h3 className="text-xl font-extrabold text-primary">{tracked.applicationId}</h3>
                      </div>
                      <span
                        className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                          (STATUS_BADGE[tracked.status] ?? STATUS_BADGE["pending"]!).cls
                        }`}
                      >
                        {localized(
                          (STATUS_BADGE[tracked.status] ?? STATUS_BADGE["pending"]!).bn,
                          (STATUS_BADGE[tracked.status] ?? STATUS_BADGE["pending"]!).en,
                        )}
                      </span>
                    </div>
                    <div className="grid gap-3 text-sm sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-muted-foreground">{localized("শিক্ষার্থীর নাম", "Student Name")}</p>
                        <p className="font-semibold">{tracked.studentNameBn}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">{localized("শ্রেণি ও শিক্ষাবর্ষ", "Class & Year")}</p>
                        <p className="font-semibold">
                          {tracked.applyingClass} ({tracked.academicYear})
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">{localized("অভিভাবক", "Guardian")}</p>
                        <p className="font-semibold">{tracked.guardianName}</p>
                      </div>
                    </div>
                    {tracked.enrolledStudentId && (
                      <p className="rounded-xl bg-emerald-500/10 px-4 py-2 text-sm font-bold text-emerald-700">
                        {localized("ভর্তি সম্পন্ন! আপনার Student ID:", "Enrolled! Assigned Student ID:")}{" "}
                        {tracked.enrolledStudentId}
                      </p>
                    )}
                    {tracked.remarks && (
                      <p className="text-sm text-muted-foreground">
                        <strong>{localized("মন্তব্য:", "Remarks:")}</strong> {tracked.remarks}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Existing Admission Info & Documents */}
        <section className="no-print bg-card px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-secondary">
                  {t("ভর্তির প্রস্তুতি")}
                </p>
                <h2 className="mt-2 text-3xl font-bold text-primary">
                  {t("আবেদনের আগে যা জেনে নেবেন")}
                </h2>
                <p className="mt-3 text-muted-foreground">
                  {t("ভর্তি-সংক্রান্ত শ্রেণি, সময়সীমা, আসন ও ফি বিদ্যালয় থেকে সরাসরি নিশ্চিত করুন।")}
                </p>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  {documents.map(({ icon: Icon, text }, index) => (
                    <article key={text} className="dashboard-panel flex gap-4 p-5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="text-xs font-bold tracking-wider text-secondary">
                          {t("প্রয়োজনীয় কাগজপত্র")} {t(String(index + 1).padStart(2, "0"))}
                        </span>
                        <p className="mt-1 font-semibold">{t(text)}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <aside className="dashboard-panel dashboard-panel-accent h-fit p-6 sm:p-8">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <GraduationCap className="h-6 w-6" />
                </span>
                <h2 className="mt-4 text-2xl font-bold">{t("ভর্তি বিষয়ে জানতে চান?")}</h2>
                <p className="mt-2 text-muted-foreground">
                  {t("ভর্তি ফরম, আসন, প্রয়োজনীয় কাগজপত্র ও অফিস সময় জানতে বিদ্যালয়ের সঙ্গে যোগাযোগ করুন।")}
                </p>
                <div className="mt-5 space-y-3">
                  <a href={`tel:${SCHOOL.phone}`} className="flex items-center gap-3 rounded-xl bg-muted p-4 font-semibold">
                    <Phone className="h-5 w-5 text-primary" />
                    {t(SCHOOL.phoneDisplay)}
                  </a>
                  <a
                    href={SCHOOL.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-xl bg-muted p-4 font-semibold"
                  >
                    <MapPin className="h-5 w-5 text-primary" />
                    {t("বিদ্যালয়ের ঠিকানা ও মানচিত্র")}
                  </a>
                </div>
                <a
                  href="/contact-us"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
                >
                  {t("যোগাযোগ পেজে যান")} <ArrowRight className="h-4 w-4" />
                </a>
              </aside>
            </div>
          </div>
        </section>

        <section className="no-print dashboard-surface px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm font-bold uppercase tracking-wider text-secondary">{t("ভর্তির ধাপ")}</p>
            <h2 className="mt-2 text-3xl font-bold text-primary">{t("সহজভাবে ভর্তি প্রক্রিয়া")}</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {steps.map(({ icon: Icon, number, title, text }) => (
                <article key={number} className="dashboard-panel p-6">
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="text-3xl font-bold text-primary/20">{t(number)}</span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{t(title)}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(text)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
