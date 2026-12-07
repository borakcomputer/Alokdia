import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Facebook,
  FileText,
  Filter,
  Globe,
  GraduationCap,
  House,
  IdCard,
  Images,
  Landmark,
  Mail,
  MapPin,
  Megaphone,
  Menu,
  Phone,
  Play,
  Quote,
  School,
  ShieldCheck,
  Trophy,
  User,
  UserCheck,
  UsersRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AlumniRegistrationModal } from "@/components/sections/AlumniRegistrationModal";
import { alumni as defaultAlumni } from "@/data/alumni";
import { EVENT_CATEGORIES, events as defaultEvents } from "@/data/events";
import { getIcon } from "@/data/icons";
import { galleryPhotos as defaultGalleryPhotos } from "@/data/gallery";
import { leaders as defaultLeaders } from "@/data/leaders";
import { notices as defaultNotices } from "@/data/notices";
import { parentReviews as defaultParentReviews } from "@/data/parents";
import { defaultAchievementRows, defaultQuickRows, defaultResultRows } from "@/data/serializable";
import { defaultVideos } from "@/data/schoolData";
import { LINK_STRIP, MENU, SCHOOL, SCHOOL_SOURCES, FACEBOOK_URL, FOOTER_LINKS } from "@/data/site";
import { slides as defaultSlides } from "@/data/slides";
import type {
  Achievement,
  Alumnus,
  EventItem,
  GalleryPhoto,
  Leader,
  Notice,
  ParentReview,
  QuickItem,
  ResultPoint,
  Slide,
  VideoItem,
} from "@/data/types";
import { useCollection } from "@/lib/admin-store";
import { useLanguage } from "@/lib/language";
import { building, logo, treePlantingGroup } from "@/data/photos";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "আলোকদিয়া উচ্চ বিদ্যালয় | Alokdia High School, Madhupur, Tangail" },
      {
        name: "description",
        content:
          "আলোকদিয়া উচ্চ বিদ্যালয়, মধুপুর, টাঙ্গাইল — নোটিশ, ভর্তি, শিক্ষক, ফলাফল ও অনুষ্ঠানের খবর।",
      },
      { property: "og:title", content: "আলোকদিয়া উচ্চ বিদ্যালয়, মধুপুর, টাঙ্গাইল" },
      {
        property: "og:description",
        content: "Alokdia High School official website — notices, admission, events and results.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { language } = useLanguage();
  const notices = useCollection<Notice>("notices", defaultNotices);
  const slides = useCollection<Slide>("slides", defaultSlides);
  const leaders = useCollection<Leader>("leaders", defaultLeaders);
  const alumni = useCollection<Alumnus>("alumni", defaultAlumni);
  const parentReviews = useCollection<ParentReview>("parents", defaultParentReviews);
  const events = useCollection<EventItem>("events", defaultEvents);
  const galleryPhotos = useCollection<GalleryPhoto>("gallery", defaultGalleryPhotos);
  const achievementRows = useCollection("achievements", defaultAchievementRows);
  const quickRows = useCollection("quick", defaultQuickRows);
  const resultRows = useCollection("results", defaultResultRows);
  const videos = useCollection<VideoItem>("videos", defaultVideos);

  const achievementItems = useMemo<Achievement[]>(
    () => achievementRows.map((item) => ({ ...item, icon: getIcon(item.icon) })),
    [achievementRows],
  );
  const quickItems = useMemo<QuickItem[]>(
    () => quickRows.map((item) => ({ ...item, icon: getIcon(item.icon) })),
    [quickRows],
  );
  const results = useMemo(() => {
    const output: Record<string, ResultPoint[]> = {};
    resultRows.forEach((row) => {
      const exam = language === "en" && row.examEn?.trim() ? row.examEn : row.exam;
      (output[exam] ??= []).push({ year: row.year, percent: Number(row.percent) });
    });
    return output;
  }, [resultRows, language]);

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-background font-sans">
      <HomeTopBar />
      <HomeSiteHeader leaders={leaders} />
      <HomeNoticeTicker notices={notices} />
      <HomeLinkStrip />

      <main>
        <HomeHeroSlider slides={slides} />
        <HomeNoticeBoard notices={notices} />
        <HomeLeaders leaders={leaders} />
        <HomeWelcomeBanner />
        <HomeAbout />
        <HomeAlumni alumni={alumni} />
        <HomeParentReviews reviews={parentReviews} />
        <HomeNewsEvents events={events} categories={EVENT_CATEGORIES} />
        <HomePhotoGallery photos={galleryPhotos} />
        <HomeVideoSection videos={videos} />
        <HomeAchievements items={achievementItems} />
        <HomeResultsChart results={results} />
        <HomeQuickAccess items={quickItems} />
      </main>

      <HomeFooter />
    </div>
  );
}

function HomeTopBar() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="site-topbar bg-topbar text-xs sm:text-sm text-topbar-foreground">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:px-4 sm:py-2">
        <div className="flex items-center gap-3 sm:gap-4 truncate">
          <a href={`tel:${SCHOOL.phone}`} className="flex items-center gap-1.5 font-medium shrink-0 hover:text-accent transition-colors">
            <Phone className="h-3.5 w-3.5 text-accent shrink-0" /> {t(SCHOOL.phoneDisplay)}
          </a>
          <a href={`mailto:${SCHOOL.email}`} className="hidden sm:flex items-center gap-1.5 truncate text-muted-foreground hover:text-white transition-colors">
            <Mail className="h-3.5 w-3.5 text-accent shrink-0" /> {SCHOOL.email}
          </a>
        </div>
        <div className="hidden lg:flex gap-4">
          <span className="flex items-center gap-1.5">
            <Landmark className="h-3.5 w-3.5 text-accent" /> {t("স্থাপিত:")} {t(SCHOOL.established)}
          </span>
          <span className="flex items-center gap-1.5">
            <IdCard className="h-3.5 w-3.5 text-accent" /> {t("ইআইআইএন:")} {t(SCHOOL.eiin)}
          </span>
        </div>
        <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
          <a
            href="/portal"
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] font-semibold text-white hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <UserCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            {t("পোর্টাল")}
          </a>
          <div
            className="flex items-center rounded-full border border-current/30 p-0.5"
            aria-label={t("নির্বাচন করুন")}
          >
            <button
              type="button"
              onClick={() => setLanguage("bn")}
              aria-pressed={language === "bn"}
              className={`rounded-full px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold ${language === "bn" ? "bg-accent text-accent-foreground" : ""}`}
            >
              {t("বাংলা")}
            </button>
            <button
              type="button"
              onClick={() => setLanguage("en")}
              aria-pressed={language === "en"}
              className={`rounded-full px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs font-semibold ${language === "en" ? "bg-accent text-accent-foreground" : ""}`}
            >
              {t("ইংরেজি")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const MENU_ICONS = [House, School, BookOpen, Bell, UsersRound, Images, Trophy, Phone];

function HomeSiteHeader({ leaders }: { leaders: Leader[] }) {
  const [open, setOpen] = useState(false);
  const [openSubIndex, setOpenSubIndex] = useState<number | null>(null);
  const { t, localized } = useLanguage();

  return (
    <>
      <header className="site-header bg-header border-b border-border/50">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:px-4 sm:py-4">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <img
              src={logo}
              alt={t("আলোকদিয়া উচ্চ বিদ্যালয় লোগো")}
              width={80}
              height={80}
              className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 shrink-0 transition-transform duration-500 hover:rotate-6 hover:scale-105"
            />
            <div className="min-w-0">
              <h1 className="text-base sm:text-2xl md:text-3xl lg:text-4xl font-extrabold leading-tight text-primary truncate sm:whitespace-normal">
                {localized(SCHOOL.nameBn, SCHOOL.nameEn)}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-secondary truncate sm:whitespace-normal mt-0.5">
                {localized(SCHOOL.motto, SCHOOL.mottoEn)}
              </p>
            </div>
          </div>
          <div className="hidden gap-2 lg:flex shrink-0">
            {leaders.map((leader) => (
              <a
                key={leader.id}
                href="/#leaders"
                className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-semibold shadow-xs hover:border-primary transition-colors"
              >
                <User className="h-4 w-4 text-primary" />
                {localized(leader.tag, leader.tagEn)}
              </a>
            ))}
          </div>
          <button
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-card text-primary shadow-xs transition hover:bg-primary hover:text-primary-foreground lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={t("মেনু")}
            aria-expanded={open}
          >
            {open ? (
              <X className="h-5 w-5 transition-transform duration-200" />
            ) : (
              <Menu className="h-5 w-5 transition-transform duration-200" />
            )}
          </button>
        </div>
      </header>

      <nav className="site-navigation sticky top-0 z-30 bg-navbar text-topbar-foreground shadow-md backdrop-blur-md">
        <ul
          className={`mx-auto max-w-7xl justify-center gap-1 px-3 py-2 lg:px-4 lg:py-1 lg:flex ${open ? "flex max-h-[calc(100dvh-4rem)] flex-col space-y-1 overflow-y-auto" : "hidden"}`}
        >
          {MENU.map((item, index) => {
            const ItemIcon = MENU_ICONS[index] ?? School;
            const hasSub = Boolean(item.sub && item.sub.length > 0);
            const isSubOpen = openSubIndex === index;

            return (
              <li key={item.label} className="group relative">
                <div className="flex items-center justify-between rounded-lg hover:bg-primary-foreground/15 transition-colors">
                  <a
                    href={item.href ?? "/"}
                    onClick={() => {
                      if (!hasSub) setOpen(false);
                    }}
                    className="flex flex-1 items-center gap-2 px-3 py-2.5 text-[15px] font-medium"
                  >
                    <ItemIcon className="icon-motion h-4 w-4 shrink-0 text-accent lg:text-current" />
                    {t(item.label)}
                  </a>

                  {hasSub && (
                    <button
                      type="button"
                      onClick={() => setOpenSubIndex(isSubOpen ? null : index)}
                      className="p-2.5 text-current hover:text-accent lg:pointer-events-none"
                      aria-label="Toggle submenu"
                    >
                      <ChevronDown
                        className={`icon-motion h-4 w-4 transition-transform duration-200 lg:group-hover:rotate-180 ${isSubOpen ? "rotate-180 text-accent" : ""}`}
                      />
                    </button>
                  )}
                </div>

                {hasSub && (
                  <>
                    {/* Desktop Hover Submenu */}
                    <ul className="z-40 hidden min-w-56 rounded-xl bg-card py-1.5 text-foreground shadow-xl lg:absolute lg:left-0 lg:top-full lg:group-hover:block lg:group-focus-within:block border border-border">
                      {item.sub!.map((subItem) => (
                        <li key={subItem.label}>
                          <a
                            href={subItem.href}
                            onClick={() => setOpen(false)}
                            className="group flex items-center gap-2 px-4 py-2 text-sm hover:bg-primary/10 hover:text-primary transition-colors"
                          >
                            <ChevronRight className="icon-motion h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                            {t(subItem.label)}
                          </a>
                        </li>
                      ))}
                    </ul>

                    {/* Mobile Accordion Submenu */}
                    {isSubOpen && (
                      <ul className="mt-1 space-y-1 rounded-xl bg-black/20 p-2 lg:hidden">
                        {item.sub!.map((subItem) => (
                          <li key={subItem.label}>
                            <a
                              href={subItem.href}
                              onClick={() => setOpen(false)}
                              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/90 hover:bg-white/10 hover:text-accent transition-colors"
                            >
                              <ChevronRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                              {t(subItem.label)}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
        <div className="h-1 bg-rule" />
      </nav>
    </>
  );
}

function HomeNoticeTicker({ notices }: { notices: Notice[] }) {
  const { localized, t } = useLanguage();

  return (
    <div className="notice-ticker border-b bg-card shadow-xs">
      <div className="mx-auto flex max-w-7xl items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2.5">
        <span className="group flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-2.5 sm:px-3.5 py-1 text-[11px] sm:text-xs font-bold text-secondary-foreground shadow-sm animate-pulse-glow">
          <Megaphone className="icon-motion h-3.5 w-3.5" /> {t("জরুরি নোটিশ")}
        </span>
        <div className="notice-ticker-track min-w-0 flex-1 overflow-hidden whitespace-nowrap">
          <div className="animate-marquee inline-block font-medium">
            {notices.slice(0, 6).map((notice) => (
              <a
                key={notice.id}
                href={`/notices/${notice.id}`}
                className="mx-6 inline-flex items-center text-foreground hover:text-primary transition-colors"
              >
                <ArrowRight className="mr-1.5 inline h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                {localized(notice.title, notice.titleEn)}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const LINK_ICONS = [FileText, ChartNoAxesColumn, CalendarDays, Download, ShieldCheck, GraduationCap, Facebook];

function HomeLinkStrip() {
  const { t } = useLanguage();

  return (
    <div className="link-strip border-b bg-muted/60">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-4 gap-y-1.5 px-3 py-2.5 text-xs sm:gap-x-6 sm:px-4 sm:text-sm font-semibold text-primary">
        {LINK_STRIP.map((link, index) => {
          const Icon = LINK_ICONS[index] ?? FileText;
          return (
            <a
              key={link.label}
              href={link.href}
              className="group inline-flex items-center gap-1.5 transition-colors hover:text-secondary"
              {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              <Icon className="icon-motion h-4 w-4 text-primary/80 group-hover:text-secondary" aria-hidden="true" /> {t(link.label)}
            </a>
          );
        })}
      </div>
    </div>
  );
}

function HomeHeroSlider({ slides }: { slides: Slide[] }) {
  const [current, setCurrent] = useState(0);
  const { t, localized } = useLanguage();
  const go = (direction: number) =>
    setCurrent((value) => (value + direction + slides.length) % slides.length);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((value) => (value + 1) % slides.length), 5500);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <section className="relative min-h-[420px] sm:min-h-[500px] md:min-h-[520px] lg:max-h-[560px] w-full overflow-hidden bg-topbar flex flex-col justify-end">
      {slides.map((slide, index) => (
        <img
          key={slide.id}
          src={slide.image}
          alt={localized(slide.title, slide.titleEn)}
          width={1280}
          height={720}
          style={{ objectPosition: slide.position }}
          className={`hero-slide absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${index === current ? "hero-slide-active opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/95 via-black/55 to-transparent sm:bg-gradient-to-r sm:from-black/85 sm:via-black/40 sm:to-transparent px-4 pb-16 pt-12 sm:px-16 sm:pb-14">
        <div
          key={current}
          className="hero-copy mx-auto w-full max-w-7xl text-primary-foreground"
        >
          <p className="inline-flex items-center gap-2 rounded-full bg-accent/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-accent backdrop-blur-xs sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            {t("শিক্ষা, মূল্যবোধ ও ভবিষ্যৎ")}
          </p>
          <h2 className="mt-2.5 max-w-2xl text-2xl font-extrabold leading-tight tracking-tight drop-shadow-md sm:text-3xl md:text-5xl">
            {slides[current] ? localized(slides[current].title, slides[current].titleEn) : ""}
          </h2>
          <p className="mt-2 max-w-xl text-xs sm:text-sm md:text-base leading-relaxed text-white/90 drop-shadow line-clamp-3 sm:line-clamp-none">
            {t("আলোকদিয়া উচ্চ বিদ্যালয়ে শেখা, বিকাশ ও এগিয়ে চলার একসঙ্গে পথচলা।")}
          </p>
          <div className="mt-4 sm:mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <a
              href="/admission"
              className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 sm:px-6 sm:py-3 text-xs sm:text-base font-bold text-accent-foreground shadow-lg transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {t("ভর্তি সম্পর্কে জানুন")} <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#about"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-black/30 px-4 py-2 sm:px-5 sm:py-3 text-xs sm:text-base font-semibold text-white backdrop-blur-xs transition hover:border-white hover:bg-black/50"
            >
              {t("আমাদের পরিচিতি")}
            </a>
          </div>
        </div>
      </div>
      {/* Slide Navigation Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-3.5 sm:bottom-4 right-4 sm:right-6 z-20 flex items-center gap-1.5 sm:gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Slide ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${index === current ? "w-6 sm:w-8 bg-accent" : "w-2 bg-white/50 hover:bg-white"}`}
            />
          ))}
        </div>
      )}
      <button
        onClick={() => go(-1)}
        aria-label={t("আগের স্লাইড")}
        className="absolute bottom-3 left-3 sm:bottom-auto sm:left-3 sm:top-1/2 z-20 grid h-9 w-9 sm:h-11 sm:w-11 sm:-translate-y-1/2 place-items-center rounded-full bg-card/85 text-primary shadow-md backdrop-blur-xs transition hover:bg-card hover:scale-105"
      >
        <ChevronLeft className="icon-motion h-4 w-4 sm:h-5 sm:w-5" />
      </button>
      <button
        onClick={() => go(1)}
        aria-label={t("পরের স্লাইড")}
        className="absolute bottom-3 left-14 sm:bottom-auto sm:left-auto sm:right-3 sm:top-1/2 z-20 grid h-9 w-9 sm:h-11 sm:w-11 sm:-translate-y-1/2 place-items-center rounded-full bg-card/85 text-primary shadow-md backdrop-blur-xs transition hover:bg-card hover:scale-105"
      >
        <ChevronRight className="icon-motion h-4 w-4 sm:h-5 sm:w-5" />
      </button>
    </section>
  );
}

function HomeSectionTitle({
  kicker,
  title,
  action,
  href = "/",
}: {
  kicker?: string;
  title: string;
  action?: string;
  href?: string;
}) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
      <div>
        {kicker && (
          <p className="flex items-center gap-2 text-xs sm:text-sm font-bold text-secondary">
            <span className="h-0.5 w-6 sm:w-8 bg-secondary" /> {t(kicker)}
          </p>
        )}
        <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">{t(title)}</h2>
        <div className="mt-2 h-1 w-14 sm:w-16 rounded bg-rule" />
      </div>
      {action && (
        <a
          href={href}
          className="group self-start sm:self-auto inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-primary px-3.5 py-1 sm:px-4 sm:py-1.5 text-xs sm:text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          {t(action)} <ArrowRight className="icon-motion h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

const NOTICE_TONES = ["bg-info", "bg-primary", "bg-accent text-accent-foreground", "bg-secondary"];

function HomeNoticeBoard({ notices }: { notices: Notice[] }) {
  const { t, localized } = useLanguage();

  return (
    <section id="notices" className="mx-auto max-w-7xl px-4 py-14">
      <HomeSectionTitle title="নোটিশ বোর্ড" action="সব দেখুন" href="/notices" />
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {notices.map((notice, index) => (
          <li
            key={notice.id}
            className="group rounded-2xl border bg-card p-2 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
          >
            <a href={`/notices/${notice.id}`} className="flex items-center gap-4 p-2">
              <span
                className={`grid h-14 w-14 shrink-0 place-items-center rounded-xl text-primary-foreground shadow-sm transition-transform duration-300 group-hover:scale-105 ${NOTICE_TONES[index % NOTICE_TONES.length]}`}
              >
                <span className="text-center leading-none">
                  <b className="block text-xl tabular-nums">{t(notice.day)}</b>
                  <span className="text-xs font-bold">{t(notice.month)}</span>
                </span>
              </span>
              <span className="flex-1">
                <span className="block font-semibold text-foreground group-hover:text-primary transition-colors">
                  {localized(notice.title, notice.titleEn)}
                </span>
                <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="icon-motion h-3.5 w-3.5 text-primary/70" /> {t(notice.day)} {t(notice.month)}{" "}
                  {t("2026")}
                </span>
              </span>
              <ChevronRight className="icon-motion h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HomeLeaders({ leaders }: { leaders: Leader[] }) {
  const { localized } = useLanguage();

  return (
    <section id="leaders" className="bg-card py-14 border-y">
      <div className="mx-auto max-w-7xl px-4">
        <HomeSectionTitle kicker="তথ্য যাচাই" title="প্রশাসনিক তথ্য" />
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {leaders.map((leader) => (
            <article
              key={leader.id}
              className={`group rounded-2xl border border-t-4 bg-background p-6 text-center shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40 ${leader.borderClass}`}
            >
              <div className="mx-auto grid h-28 w-28 place-items-center overflow-hidden rounded-full bg-muted border-2 border-primary/20 ring-4 ring-primary/5 transition-transform duration-500 group-hover:scale-105">
                {leader.image ? (
                  <img
                    src={leader.image}
                    alt={localized(leader.name, leader.nameEn)}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <User className="h-12 w-12 text-muted-foreground" />
                )}
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-secondary">
                {localized(leader.tag, leader.tagEn)}
              </p>
              <h3 className="text-xl font-bold text-foreground mt-1">{localized(leader.name, leader.nameEn)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {localized(leader.text, leader.textEn)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeWelcomeBanner() {
  const { t, localized } = useLanguage();

  return (
    <section
      id="welcome"
      className="relative overflow-hidden py-14 sm:py-24 text-center text-primary-foreground"
    >
      <img
        src={treePlantingGroup}
        alt=""
        loading="lazy"
        width={1280}
        height={720}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-topbar/85 via-topbar/75 to-topbar/90 backdrop-blur-2xs" />
      <div className="relative mx-auto max-w-3xl px-4">
        <p className="text-xs font-bold uppercase tracking-widest text-accent/90">{t("স্বাগতম")}</p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight md:text-5xl text-white drop-shadow-md">
          {localized(SCHOOL.nameBn, SCHOOL.nameEn)}
        </h2>
        <p className="mt-3 text-lg font-medium text-accent drop-shadow">{localized(SCHOOL.motto, SCHOOL.mottoEn)}</p>
        <a
          href="#about"
          className="btn-shimmer mt-8 inline-flex items-center gap-2 rounded-full bg-secondary px-7 py-3.5 font-bold text-secondary-foreground shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
        >
          {t("আমাদের গল্প জানুন")} <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}

function HomeAbout() {
  const { t, localized } = useLanguage();
  const facts = [
    { icon: CalendarDays, label: "প্রতিষ্ঠাকাল", value: `${SCHOOL.established} সাল` },
    { icon: IdCard, label: "ইআইআইএন নম্বর", value: SCHOOL.eiin },
    { icon: GraduationCap, label: "শিক্ষার স্তর", value: "মাধ্যমিক" },
    { icon: Building2, label: "ব্যবস্থাপনা", value: "বেসরকারি" },
    { icon: School, label: "শিক্ষা বোর্ড", value: "ঢাকা" },
    { icon: MapPin, label: "অবস্থান", value: "আলোকদিয়া, মধুপুর, টাঙ্গাইল" },
  ];

  return (
    <section
      id="about"
      className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 lg:grid-cols-2"
    >
      <div className="overflow-hidden rounded-2xl shadow-card group">
        <img
          src={building}
          alt={t("আলোকদিয়ার উচ্চ বিদ্যালয়ের ভবন")}
          loading="lazy"
          width={1280}
          height={720}
          className="aspect-video w-full rounded-2xl object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div>
        <HomeSectionTitle kicker="আমাদের সম্পর্কে" title="আলোকদিয়ায় স্বাগতম" />
        <p className="mt-5 text-muted-foreground leading-relaxed">{localized(SCHOOL.about, SCHOOL.aboutEn)}</p>
        <h3 className="mt-6 font-bold text-primary">{t("প্রতিষ্ঠানের পরিচিতি")}</h3>
        <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-3">
          {facts.map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="group rounded-xl border bg-card p-3 sm:p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
            >
              <span className="mb-2.5 sm:mb-3 grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                <Icon className="icon-motion h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              <dt className="text-xs font-medium text-muted-foreground">{t(label)}</dt>
              <dd className="mt-1 break-words font-semibold text-foreground text-xs sm:text-sm">{t(value)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 rounded-xl border border-secondary/30 bg-secondary/5 p-4 text-sm">
          <h3 className="font-bold text-primary">{t("যাচাই-সংক্রান্ত নোট")}</h3>
          <p className="mt-1 text-muted-foreground">
            {t(
              "বর্তমান প্রধান শিক্ষক, প্রতিষ্ঠাতা, ম্যানেজিং কমিটি, শিক্ষক-শিক্ষার্থী সংখ্যা এবং সাম্প্রতিক এসএসসি ফলাফলের নির্ভরযোগ্য হালনাগাদ তথ্য পাওয়া যায়নি। অনলাইন ডিরেক্টরিতে এমপিওভুক্তির উল্লেখ থাকলেও তা বিদ্যালয় থেকে নিশ্চিত করা প্রয়োজন।",
            )}
          </p>
          <p className="mt-2 text-muted-foreground">
            {t(
              "২০১১ সালের একটি প্রতিবেদনে তৎকালীন প্রধান শিক্ষক হিসেবে মোঃ আবুল কালাম আজাদের নাম উল্লেখ আছে; এটি বর্তমান দায়িত্বের নিশ্চয়তা নয়।",
            )}
          </p>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          {t("তথ্যসূত্র:")}{" "}
          {SCHOOL_SOURCES.map((source, index) => (
            <span key={source.href}>
              {index > 0 && " · "}
              <a
                href={source.href}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                {t(source.label)}
              </a>
            </span>
          ))}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          {t(
            "যোগাযোগের অনলাইন তালিকায় নম্বরের অমিল রয়েছে; ফোন ও ওয়েবসাইট আগে বিদ্যালয় থেকে যাচাই করুন।",
          )}
        </p>
        <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
          <a
            href="#welcome"
            className="group justify-center inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground shadow-sm transition hover:shadow-md hover:-translate-y-0.5"
          >
            {t("আরও জানুন")} <ArrowRight className="icon-motion h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={SCHOOL.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="group justify-center inline-flex items-center gap-2 rounded-full border border-primary px-5 py-2.5 font-semibold text-primary shadow-xs transition hover:bg-primary/5 hover:-translate-y-0.5"
          >
            <MapPin className="icon-motion h-4 w-4" aria-hidden="true" />
            {t("মানচিত্রে দেখুন")}
          </a>
        </div>
      </div>
    </section>
  );
}

function HomeAlumni({ alumni }: { alumni: Alumnus[] }) {
  const { localized } = useLanguage();
  const [modalOpen, setModalOpen] = useState(false);

  const displayList = useMemo(() => {
    if (!alumni.length) return [];
    let list = [...alumni];
    while (list.length < 8) {
      list = [...list, ...alumni];
    }
    return [...list, ...list];
  }, [alumni]);

  return (
    <section id="alumni" className="overflow-hidden bg-card py-14">
      <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <HomeSectionTitle kicker="গর্বিত প্রাক্তন শিক্ষার্থী" title="আলোকদিয়ার তারকারা" />
        <Button
          onClick={() => setModalOpen(true)}
          className="btn-shimmer gap-2 rounded-xl bg-primary px-5 py-2.5 font-bold text-primary-foreground shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg w-full sm:w-auto justify-center"
        >
          <GraduationCap className="h-5 w-5" />
          {localized("প্রাক্তন শিক্ষার্থী নিবন্ধন", "Alumni Registration")}
        </Button>
      </div>

      <div className="relative mt-8 w-full overflow-hidden">
        {/* Soft edge gradients */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-card to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-card to-transparent sm:w-24" />

        <div className="animate-marquee-infinite flex gap-4 sm:gap-5 py-4">
          {displayList.map((item, index) => (
            <article
              key={`${item.id}-${index}`}
              className="w-48 sm:w-56 shrink-0 rounded-2xl border bg-background p-4 sm:p-5 text-center shadow-card transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:border-primary/40"
            >
              <div className="mx-auto grid h-20 w-20 sm:h-24 sm:w-24 place-items-center overflow-hidden rounded-full bg-muted border-2 border-primary/20 ring-4 ring-primary/5 transition-transform duration-500 hover:scale-105">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={localized(item.name, item.nameEn)}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <User className="h-10 w-10 text-muted-foreground" />
                )}
              </div>
              <h3 className="mt-3 font-bold text-foreground text-sm sm:text-base">
                {(localized(item.name, item.nameEn) || "").replace(/ \d+$/, "")}{" "}
                {localized(item.name, item.nameEn).match(/ \d+$/)?.[0] ?? ""}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {localized(item.university, item.universityEn)}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-secondary">
                {localized("ব্যাচ", "Batch")}{" "}
                {(localized(item.batch, item.batchEn) || "").match(/\d+$/)?.[0] ?? ""}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* Call to action invitation banner */}
      <div className="mx-auto max-w-7xl px-4 mt-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/10 via-primary/5 to-accent/15 p-5 sm:p-8 shadow-sm text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-bold text-foreground">
                {localized("আপনিও কি আলোকদিয়ার প্রাক্তন শিক্ষার্থী?", "Are you an alumnus of Alokdia?")}
              </h4>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                {localized(
                  "আমাদের ডাটাবেসে আপনার বর্তমান তথ্য যুক্ত করে সাবেক সহপাঠীদের সাথে সংযুক্ত থাকুন।",
                  "Register your details to stay connected with your batchmates and school.",
                )}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setModalOpen(true)}
            className="btn-shimmer shrink-0 gap-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 font-bold shadow-md hover:shadow-lg transition-transform hover:-translate-y-0.5 w-full md:w-auto justify-center"
          >
            {localized("নিবন্ধন ফরম পূরণ করুন", "Fill Registration Form")}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <AlumniRegistrationModal open={modalOpen} onOpenChange={setModalOpen} />
    </section>
  );
}

function HomeParentReviews({ reviews }: { reviews: ParentReview[] }) {
  const { localized } = useLanguage();

  return (
    <section className="mx-auto max-w-7xl px-4 py-14">
      <HomeSectionTitle kicker="মতামত" title="অভিভাবকেরা যা বলেন" />
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {reviews.map((review) => (
          <figure key={review.id} className="rounded-2xl border bg-card p-6 shadow-card">
            <Quote className="h-8 w-8 text-accent" />
            <blockquote className="mt-2 text-lg">
              {localized(review.quote, review.quoteEn)}
            </blockquote>
            <figcaption className="mt-4 flex items-center gap-3">
              <img src={logo} alt="" width={40} height={40} loading="lazy" className="h-10 w-10" />
              <span>
                <b className="block">{localized(review.name, review.nameEn)}</b>
                <span className="text-sm text-muted-foreground">
                  {localized(review.role, review.roleEn)}
                </span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function HomeNewsEvents({ events, categories }: { events: EventItem[]; categories: string[] }) {
  const [category, setCategory] = useState("সব");
  const { t, localized } = useLanguage();
  const shown = events.filter((event) => category === "সব" || event.category === category);

  return (
    <section className="bg-card py-14">
      <div className="mx-auto max-w-7xl px-4">
        <HomeSectionTitle
          kicker="ক্যাম্পাস লাইফ"
          title="সংবাদ ও অনুষ্ঠান"
          action="সব দেখুন"
          href="/news-events"
        />
        <div
          className="mt-6 flex flex-wrap items-center gap-2"
          role="group"
          aria-label={t("বিভাগ")}
        >
          <Filter className="h-4 w-4 text-secondary" aria-hidden="true" />
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${category === item ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary"}`}
            >
              {t(item)}
            </button>
          ))}
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {shown.map((event) => (
            <article
              key={event.id}
              className="group overflow-hidden rounded-2xl border bg-background shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:border-primary/40"
            >
              <div className="relative overflow-hidden">
                <img
                  src={event.image}
                  alt={localized(event.title, event.titleEn)}
                  loading="lazy"
                  width={1280}
                  height={720}
                  className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {event.day && (
                  <span className="absolute left-3 top-3 rounded-xl bg-card/95 px-2.5 py-1 text-center leading-none shadow-md backdrop-blur-xs">
                    <CalendarDays
                      className="mx-auto mb-1 h-3.5 w-3.5 text-primary"
                      aria-hidden="true"
                    />
                    <b className="block text-lg text-primary tabular-nums">{t(event.day)}</b>
                    <span className="text-xs font-bold text-muted-foreground">{t(event.month ?? "")}</span>
                  </span>
                )}
                <span className="absolute right-3 top-3 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground shadow-sm">
                  {localized(event.category, event.categoryEn)}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-foreground text-lg group-hover:text-primary transition-colors">{localized(event.title, event.titleEn)}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-2">
                  {localized(event.text, event.textEn)}
                </p>
                <a
                  href={`/news-events/${event.id}`}
                  className="group/link mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-secondary transition-colors"
                >
                  {t("আরও পড়ুন")} <ArrowRight className="icon-motion h-4 w-4 group-hover/link:translate-x-1 transition-transform" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomePhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
  const { t, localized } = useLanguage();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  // হোমপেজে শুধুমাত্র সর্বশেষ ১২টি ছবি দেখাবে
  const displayPhotos = useMemo(() => photos.slice(0, 12), [photos]);
  const activePhoto = activeIndex === null ? null : displayPhotos[activeIndex];
  const showPrevious = () =>
    setActiveIndex((index) =>
      index === null ? null : (index - 1 + displayPhotos.length) % displayPhotos.length,
    );
  const showNext = () =>
    setActiveIndex((index) => (index === null ? null : (index + 1) % displayPhotos.length));

  return (
    <>
      <section id="gallery" className="mx-auto max-w-7xl px-4 py-14">
        <HomeSectionTitle
          kicker="স্মৃতির অ্যালবাম"
          title="ফটো গ্যালারি"
          action="সব দেখুন"
          href="/gallery"
        />
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 sm:gap-4">
          {displayPhotos.map((photo, index) => (
            <figure
              key={photo.id}
              className="group relative overflow-hidden rounded-2xl shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`${t("ছবি দেখুন")}: ${localized(photo.caption, photo.captionEn)}`}
                className="relative block w-full cursor-zoom-in text-left overflow-hidden rounded-2xl"
              >
                <img
                  src={photo.image}
                  alt={localized(photo.caption, photo.captionEn)}
                  loading="lazy"
                  width={640}
                  height={480}
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-3 pt-10 text-left text-xs font-semibold text-white drop-shadow">
                  {localized(photo.caption, photo.captionEn)}
                </span>
              </button>
            </figure>
          ))}
        </div>

        {photos.length > 12 && (
          <div className="mt-8 text-center">
            <Link
              to="/gallery"
              className="btn-shimmer inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-7 py-3 text-sm font-bold text-primary transition-all duration-300 hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:-translate-y-0.5"
            >
              {localized(`সকল ছবি দেখুন (${photos.length}টি)`, `View All Photos (${photos.length})`)}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </section>
      <Dialog
        open={activePhoto !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent
          closeLabel={t("বন্ধ করুন")}
          className="w-[calc(100%-2rem)] max-w-5xl border-0 bg-black p-3 text-white sm:p-5"
        >
          {activePhoto && activeIndex !== null && (
            <>
              <DialogTitle className="sr-only">
                {localized(activePhoto.caption, activePhoto.captionEn)}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {t("ছবি")} {t(String(activeIndex + 1))} {t("এর মধ্যে")} {t(String(displayPhotos.length))}
              </DialogDescription>
              <div className="relative flex min-h-48 items-center justify-center">
                <img
                  src={activePhoto.image}
                  alt={localized(activePhoto.caption, activePhoto.captionEn)}
                  className="max-h-[75vh] max-w-full object-contain"
                />
                {displayPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrevious}
                      aria-label={t("আগের ছবি")}
                      className="absolute left-2 grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white hover:bg-black/85"
                    >
                      <ChevronLeft aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label={t("পরের ছবি")}
                      className="absolute right-2 grid h-11 w-11 place-items-center rounded-full bg-black/60 text-white hover:bg-black/85"
                    >
                      <ChevronRight aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
              <p className="text-center text-sm font-medium text-white">
                {localized(activePhoto.caption, activePhoto.captionEn)}
                <span className="ml-2 text-white/70">
                  ({t(String(activeIndex + 1))}/{t(String(displayPhotos.length))})
                </span>
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function HomeVideoSection({ videos }: { videos: VideoItem[] }) {
  const { localized } = useLanguage();
  const displayVideos = videos.slice(0, 4);
  if (!displayVideos.length) return null;

  return (
    <section id="video-gallery" className="bg-card py-14 border-t">
      <div className="mx-auto max-w-7xl px-4">
        <HomeSectionTitle
          kicker="ক্যাম্পাস ভিডিও"
          title="ভিডিও গ্যালারি"
          action="সব দেখুন"
          href="/video-gallery"
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {displayVideos.map((video) => (
            <a
              key={video.id}
              href="/video-gallery"
              className="group overflow-hidden rounded-2xl border bg-background shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl"
            >
              <div className="relative overflow-hidden">
                <img
                  src={video.thumbnail}
                  alt={localized(video.title, video.titleEn)}
                  loading="lazy"
                  width={640}
                  height={360}
                  className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 grid place-items-center bg-black/30 transition group-hover:bg-black/45">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg transition group-hover:scale-110">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </span>
               </div>
              <div className="p-4">
                <span className="text-[11px] font-bold text-secondary">
                  {localized(video.category, video.categoryEn)}
                </span>
                <h3 className="mt-1 line-clamp-2 text-sm font-bold text-foreground group-hover:text-primary">
                  {localized(video.title, video.titleEn)}
                </h3>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeAchievements({ items }: { items: Achievement[] }) {
  const { t, localized } = useLanguage();

  return (
    <section className="bg-navbar py-16 text-topbar-foreground border-y border-white/10 relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4">
        <p className="text-center text-xs font-bold uppercase tracking-widest text-accent">
          {t("প্রতিষ্ঠানের সংক্ষিপ্ত পরিচিতি")}
        </p>
        <h2 className="text-center text-2xl md:text-3xl font-extrabold text-white mt-1">
          {t("আমাদের সাফল্যের মাইলফলক")}
        </h2>
        <div className="mt-8 sm:mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 sm:gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="group rounded-2xl bg-white/10 p-4 sm:p-6 text-center backdrop-blur-xs border border-white/10 transition-all duration-300 hover:-translate-y-1.5 hover:bg-white/15 hover:border-accent/40 hover:shadow-xl"
            >
              <item.icon className="mx-auto h-7 w-7 sm:h-9 sm:w-9 text-accent transition-transform duration-300 group-hover:scale-110" />
              <div className="mt-2.5 sm:mt-3 text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{t(item.number)}</div>
              <div className="mt-1 text-xs sm:text-sm font-medium text-white/85">{localized(item.label, item.labelEn)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeResultsChart({ results }: { results: Record<string, ResultPoint[]> }) {
  const { t } = useLanguage();
  const exams = Object.keys(results);
  const [selected, setExam] = useState("");
  const exam = results[selected] ? selected : (exams[0] ?? "");
  const points = results[exam] ?? [];
  const schoolFacts = [
    { icon: IdCard, label: "ইআইআইএন নম্বর", value: SCHOOL.eiin },
    { icon: CalendarDays, label: "প্রতিষ্ঠাকাল", value: SCHOOL.established },
    { icon: GraduationCap, label: "শিক্ষার স্তর", value: "মাধ্যমিক" },
  ];

  return (
    <section id="results" className="dashboard-surface py-14">
      <div className="mx-auto max-w-7xl px-4">
        <HomeSectionTitle kicker="এক নজরে" title="ফলাফল ও পরিসংখ্যান" />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <aside className="dashboard-panel p-5">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                <IdCard className="h-5 w-5" />
              </span>
              {t("প্রতিষ্ঠানের পরিচিতি")}
            </h3>
            <div className="mt-4 divide-y">
              {schoolFacts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3 py-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="flex-1 text-sm text-muted-foreground">{t(label)}</span>
                  <strong className="text-base">{t(value)}</strong>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-muted p-4 text-sm">
              <GraduationCap className="h-5 w-5 shrink-0 text-primary" />
              <span>{t("ঢাকা শিক্ষা বোর্ড")}</span>
            </div>
          </aside>
          <div className="dashboard-panel dashboard-panel-accent p-5 sm:p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <BarChart3 className="h-5 w-5 text-primary" />
                {t("এসএসসি ফলাফল")}
              </h3>
              {exams.length > 0 && (
                <div className="flex flex-wrap rounded-xl bg-muted p-1">
                  {exams.map((key) => (
                    <button
                      key={key}
                      onClick={() => setExam(key)}
                      aria-pressed={exam === key}
                      className={`rounded-lg px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold ${exam === key ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`}
                    >
                      {t(key)}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {points.length > 0 ? (
              <div className="mt-6 overflow-x-auto rounded-xl bg-muted/50">
                <div className="flex h-60 sm:h-64 min-w-[280px] items-end gap-2 sm:gap-4 p-3 sm:p-5">
                  {points.map((point) => (
                    <div
                      key={`${exam}-${point.year}`}
                      className="bar-col flex h-full min-w-[40px] flex-1 flex-col items-center justify-end gap-1.5 sm:gap-2"
                    >
                      <strong className="text-xs sm:text-sm text-primary">{t(`${point.percent}%`)}</strong>
                      <div
                        className="bar-grow w-full max-w-16 rounded-t-md"
                        style={{ height: `${point.percent * 0.8}%` }}
                      />
                      <span className="text-[11px] sm:text-xs text-muted-foreground">{t(point.year)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6 flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed bg-muted/40 p-6 text-center">
                <BarChart3 className="h-9 w-9 text-primary/70" />
                <p className="mt-3 font-semibold">
                  {t("যাচাইকৃত ফলাফলের পরিসংখ্যান এখনো যোগ করা হয়নি।")}
                </p>
                <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                  {t(
                    "ঢাকা বোর্ডের ফলাফল পোর্টালে পরীক্ষা হিসেবে এসএসসি, বোর্ড হিসেবে ঢাকা এবং ফলাফলের ধরন হিসেবে প্রতিষ্ঠানভিত্তিক ফলাফল নির্বাচন করে ইআইআইএন নম্বর ১১৪৩৯৮ লিখুন।",
                  )}
                </p>
                <a
                  href="https://eboardresults.com/v2/home?lang=bn"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground"
                >
                  {t("ফলাফল পোর্টালে যান")}
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function HomeQuickAccess({ items }: { items: QuickItem[] }) {
  const { localized } = useLanguage();

  return (
    <section id="quick" className="dashboard-surface border-y py-14">
      <div className="mx-auto max-w-7xl px-4">
        <HomeSectionTitle kicker="সেবা" title="দ্রুত প্রবেশ" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <a
              key={item.id}
              href={
                item.href
                  ? item.href
                  : item.title === "ভর্তি"
                    ? "/admission"
                    : item.title === "নোটিশ"
                      ? "/notices"
                      : item.title === "ফলাফল"
                        ? "/results"
                        : "/contact-us"
              }
              className={`group rounded-2xl p-6 text-white shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${item.colorClass}`}
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/20 backdrop-blur-xs transition-transform duration-300 group-hover:scale-115">
                <item.icon className="icon-motion h-6 w-6" />
              </span>
              <h3 className="mt-4 text-xl font-bold">{localized(item.title, item.titleEn)}</h3>
              <p className="mt-1 text-sm text-white/90 leading-relaxed">{localized(item.text, item.textEn)}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent group-hover:text-white transition-colors">
                {localized(item.action, item.actionEn)}
                <ArrowRight className="icon-motion h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeFooter() {
  const { t, localized } = useLanguage();

  return (
    <footer id="contact" className="bg-topbar text-topbar-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt=""
              width={56}
              height={56}
              loading="lazy"
              className="h-14 w-14 rounded-full bg-card p-1"
            />
            <div>
              <b className="block text-lg">{localized(SCHOOL.nameBn, SCHOOL.nameEn)}</b>
            </div>
          </div>
          <p className="mt-4 text-sm opacity-75">
            {localized(SCHOOL.footerText, SCHOOL.footerTextEn)}
          </p>
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noreferrer"
            className="group mt-4 inline-flex items-center gap-2 font-semibold text-accent"
          >
            <Facebook className="icon-motion h-4 w-4" aria-hidden="true" />{" "}
            {t("ফেসবুক গ্রুপে যোগ দিন")}
          </a>
        </div>
        <div>
          <h4 className="font-bold text-accent">{t("দ্রুত লিংক")}</h4>
          <ul className="mt-3 space-y-1.5 text-sm opacity-85">
            {FOOTER_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="group inline-flex items-center gap-1.5">
                  <ArrowRight className="icon-motion h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {t(link.label)}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-accent">{t("যোগাযোগ")}</h4>
          <ul className="mt-3 space-y-2 text-sm opacity-85">
            <li className="flex gap-2">
              <MapPin className="h-4 w-4 shrink-0" />{" "}
              <a href={SCHOOL.mapUrl} target="_blank" rel="noreferrer">
                {localized(SCHOOL.address, SCHOOL.addressEn)}, {t("পোস্ট কোড")} {t(SCHOOL.postCode)}
              </a>
            </li>
            <li className="flex gap-2">
              <Phone className="h-4 w-4 shrink-0" />{" "}
              <a href={`tel:${SCHOOL.phone}`}> {t(SCHOOL.phoneDisplay)}</a>
            </li>
            <li className="flex gap-2">
              <Mail className="h-4 w-4 shrink-0" />{" "}
              <a href={`mailto:${SCHOOL.email}`}>{SCHOOL.email}</a>
            </li>
            <li className="flex gap-2">
              <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />{" "}
              <a href={SCHOOL.website} target="_blank" rel="noreferrer">
                {(SCHOOL.website || "").replace("https://www.", "")}
              </a>
            </li>
          </ul>
          <p className="mt-3 text-xs opacity-70">
            {t(
              "ফোন ও ওয়েবসাইটের তথ্য অনলাইন ডিরেক্টরি থেকে নেওয়া; যোগাযোগের আগে বিদ্যালয় থেকে যাচাই করুন।",
            )}
          </p>
        </div>
        <div>
          <h4 className="font-bold text-accent">{t("প্রতিষ্ঠানের তথ্য")}</h4>
          <div className="mt-3 divide-y divide-white/10 rounded-xl border border-white/10 bg-white/5 px-4">
            <div className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="opacity-75">{t("ইআইআইএন নম্বর")}</span>
              <strong>{t("114398")}</strong>
            </div>
            <div className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="opacity-75">{t("প্রতিষ্ঠাকাল")}</span>
              <strong>{t("১৯৯৫")}</strong>
            </div>
            <div className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="opacity-75">{t("শিক্ষার স্তর")}</span>
              <strong>{t("মাধ্যমিক")}</strong>
            </div>
          </div>
        </div>
      </div>
      <div className="h-1 bg-rule" />
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs opacity-75 sm:flex-row">
        <p>{localized(SCHOOL.copyright, SCHOOL.copyrightEn)}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a href="/privacy-policy" className="hover:text-accent hover:underline">
            {t("গোপনীয়তা নীতি")}
          </a>
          <span>·</span>
          <a href="/terms" className="hover:text-accent hover:underline">
            {t("শর্তাবলি")}
          </a>
          <span>·</span>
          <a href="/faq" className="hover:text-accent hover:underline">
            FAQ
          </a>
          <span>·</span>
          <a href="/sitemap" className="hover:text-accent hover:underline">
            {t("সাইটম্যাপ")}
          </a>
        </div>
        <span className="hidden sm:inline" aria-hidden="true">
          ·
        </span>
        <p>
          Developed by{" "}
          <a
            href="https://mahedi-portfolio-v2.vercel.app"
            target="_blank"
            rel="noreferrer" 
            className="font-bold text-accent underline-offset-4 hover:underline"
          >
            Mahedi Hasan
          </a>
        </p>
      </div>
    </footer>
  );
}
