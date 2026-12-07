// লোগো + স্কুলের নাম + মেনু বার।
// মোবাইলের মেনু খোলা/বন্ধ (open) এখানেই সামলানো হয়।
// দুটো আলাদা <header> ও <nav> ফ্র্যাগমেন্টে রাখা হয়েছে যাতে nav "sticky" থাকে।
import { useState } from "react";
import {
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  House,
  Images,
  Menu,
  Phone,
  School,
  Trophy,
  User,
  UsersRound,
  X,
} from "lucide-react";
import { SCHOOL, MENU } from "@/data/site";
import { logo } from "@/data/photos";
import type { Leader } from "@/data/types";
import { useLanguage } from "@/lib/language";

const MENU_ICONS = [House, School, BookOpen, Bell, UsersRound, Images, Trophy, Phone];

export function SiteHeader({ leaders }: { leaders: Leader[] }) {
  const [open, setOpen] = useState(false);
  const [openSubIndex, setOpenSubIndex] = useState<number | null>(null);
  const { t, localized } = useLanguage();

  return (
    <>
      {/* লোগো ও নাম */}
      <header className="site-header bg-header border-b border-border/50">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:px-4 sm:py-4">
          <a href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-4">
            <img
              src={logo}
              alt={t("আলোকদিয়া উচ্চ বিদ্যালয় লোগো")}
              width={80}
              height={80}
              className="h-12 w-12 shrink-0 transition-transform duration-500 hover:rotate-6 hover:scale-105 sm:h-16 sm:w-16 md:h-20 md:w-20"
            />
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold leading-tight text-primary sm:whitespace-normal sm:text-2xl md:text-4xl">
                {localized(SCHOOL.nameBn, SCHOOL.nameEn)}
              </h1>
              <p className="mt-0.5 truncate text-xs font-medium text-secondary sm:whitespace-normal sm:text-sm md:text-base">
                {localized(SCHOOL.motto, SCHOOL.mottoEn)}
              </p>
            </div>
          </a>
          <div className="hidden shrink-0 gap-2 lg:flex">
            {leaders.map((l) => (
              <a
                key={l.id}
                href="/#leaders"
                className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-semibold shadow-sm hover:border-primary"
              >
                <User className="h-4 w-4 text-primary" /> {localized(l.tag, l.tagEn)}
              </a>
            ))}
          </div>
          <button
            type="button"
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

      {/* মেনু বার (ড্রপডাউনসহ) */}
      <nav className="site-navigation sticky top-0 z-30 bg-navbar text-topbar-foreground shadow-md backdrop-blur-md">
        <ul
          className={`mx-auto max-w-7xl justify-center gap-1 px-3 py-2 lg:flex lg:px-4 lg:py-1 ${
            open ? "flex max-h-[calc(100dvh-4rem)] flex-col space-y-1 overflow-y-auto" : "hidden"
          }`}
        >
          {MENU.map((item, index) => {
            const ItemIcon = MENU_ICONS[index] ?? School;
            const hasSub = Boolean(item.sub && item.sub.length > 0);
            const isSubOpen = openSubIndex === index;

            return (
              <li key={item.label} className="group relative">
                <div className="flex items-center justify-between rounded-lg transition-colors hover:bg-primary-foreground/15">
                  <a
                    href={item.href ?? "/"}
                    onClick={() => setOpen(false)}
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
                      aria-expanded={isSubOpen}
                    >
                      <ChevronDown
                        className={`icon-motion h-4 w-4 transition-transform duration-200 lg:group-hover:rotate-180 ${isSubOpen ? "rotate-180 text-accent" : ""}`}
                      />
                    </button>
                  )}
                </div>
                {hasSub && (
                  <>
                    <ul className="z-40 hidden min-w-56 rounded-xl border border-border bg-card py-1.5 text-foreground shadow-xl lg:absolute lg:left-0 lg:top-full lg:group-hover:block lg:group-focus-within:block">
                      {item.sub!.map((s) => (
                        <li key={s.label}>
                          <a
                            href={s.href}
                            onClick={() => setOpen(false)}
                            className="group flex items-center gap-2 px-4 py-2 text-sm transition-colors hover:bg-primary/10 hover:text-primary"
                          >
                            <ChevronRight className="icon-motion h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                            {t(s.label)}
                          </a>
                        </li>
                      ))}
                    </ul>
                    {isSubOpen && (
                      <ul className="mt-1 space-y-1 rounded-xl bg-black/20 p-2 lg:hidden">
                        {item.sub!.map((s) => (
                          <li key={s.label}>
                            <a
                              href={s.href}
                              onClick={() => setOpen(false)}
                              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/90 transition-colors hover:bg-white/10 hover:text-accent"
                            >
                              <ChevronRight className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                              {t(s.label)}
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
