import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Printer, ShieldCheck } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { SCHOOL_RULES } from "@/data/schoolData";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/rules")({
  head: () => ({ meta: [{ title: "নিয়মাবলি ও আচরণবিধি | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: RulesPage,
});

function RulesPage() {
  const { localized } = useLanguage();

  return (
    <ContentPage
      title="বিদ্যালয়ের নিয়মাবলি"
      titleEn="School Rules & Code of Conduct"
      intro="শিক্ষার্থীদের উপস্থিতি, নির্ধারিত পোশাক, শৃঙ্খলা এবং পরীক্ষার নিয়মাবলি।"
      introEn="Guidelines on student attendance, uniform, campus discipline, and examinations."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="no-print flex justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            >
              <Printer className="h-4 w-4" />
              {localized("নিয়মাবলি প্রিন্ট / PDF", "Print Rules / PDF")}
            </button>
          </div>

          <div className="print-sheet grid gap-6 md:grid-cols-2">
            {SCHOOL_RULES.map((section, idx) => (
              <article key={section.titleEn} className="dashboard-panel dashboard-panel-accent p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 font-bold text-primary">
                    {idx + 1}
                  </span>
                  <h2 className="text-xl font-bold text-primary">{localized(section.titleBn, section.titleEn)}</h2>
                </div>
                <ul className="mt-5 space-y-3">
                  {section.itemsBn.map((itemBn, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{localized(itemBn, section.itemsEn[i])}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="dashboard-panel flex items-start gap-3 p-5 text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
            <p>
              {localized(
                "বিদ্যালয়ের সুষ্ঠু শিক্ষার পরিবেশ বজায় রাখতে শিক্ষার্থী ও অভিভাবক উভয়ের সহযোগিতা কাম্য। বিশেষ প্রয়োজনে প্রধান শিক্ষকের কার্যালয়ে যোগাযোগ করুন।",
                "Cooperation from both students and guardians is requested to maintain a positive learning environment. Contact the Head Teacher's office for any clarification.",
              )}
            </p>
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
