// একদম উপরের গাঢ় বার: ফোন, ইমেইল, স্থাপিত সাল, EIIN
import { Phone, Mail, Landmark, IdCard, UserCheck } from "lucide-react";
import { SCHOOL } from "@/data/site";
import { useLanguage } from "@/lib/language";

export function TopBar() {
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
