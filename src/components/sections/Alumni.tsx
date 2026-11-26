// প্রাক্তন শিক্ষার্থী — পাশে স্ক্রল করা কার্ড
import { useMemo } from "react";
import { User } from "lucide-react";
import { SectionTitle } from "@/components/shared/SectionTitle";
import type { Alumnus } from "@/data/types";
import { useLanguage } from "@/lib/language";

export function Alumni({ alumni }: { alumni: Alumnus[] }) {
  const { localized } = useLanguage();

  const displayList = useMemo(() => {
    if (!alumni.length) return [];
    let list = [...alumni];
    while (list.length < 8) {
      list = [...list, ...alumni];
    }
    return [...list, ...list];
  }, [alumni]);

  return (
    <section className="overflow-hidden bg-card py-14">
      <div className="mx-auto max-w-7xl px-4">
        <SectionTitle kicker="গর্বিত প্রাক্তন শিক্ষার্থী" title="আলোকদিয়ার তারকারা" />
      </div>

      <div className="relative mt-8 w-full overflow-hidden">
        {/* Soft edge gradients */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-card to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-card to-transparent sm:w-24" />

        <div className="animate-marquee-infinite flex gap-5 py-4">
          {displayList.map((a, index) => (
            <article
              key={`${a.id}-${index}`}
              className="w-56 shrink-0 rounded-2xl border bg-background p-5 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mx-auto grid h-24 w-24 place-items-center overflow-hidden rounded-full bg-muted border-2 border-primary/20">
                {a.image ? (
                  <img
                    src={a.image}
                    alt={localized(a.name, a.nameEn)}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <User className="h-10 w-10 text-muted-foreground" />
                )}
              </div>
              <h3 className="mt-3 font-bold">
                {localized(a.name, a.nameEn).replace(/ \d+$/, "")}{" "}
                {localized(a.name, a.nameEn).match(/ \d+$/)?.[0] ?? ""}
              </h3>
              <p className="text-sm text-muted-foreground">{localized(a.university, a.universityEn)}</p>
              <p className="mt-1 text-xs font-semibold text-secondary">
                {localized("ব্যাচ", "Batch")} {localized(a.batch, a.batchEn).match(/\d+$/)?.[0] ?? ""}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
