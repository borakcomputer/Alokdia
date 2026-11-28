// প্রাক্তন শিক্ষার্থী — পাশে স্ক্রল করা কার্ড
import { useMemo, useState } from "react";
import { User, GraduationCap, ArrowRight } from "lucide-react";
import { SectionTitle } from "@/components/shared/SectionTitle";
import type { Alumnus } from "@/data/types";
import { useLanguage } from "@/lib/language";
import { Button } from "@/components/ui/button";
import { AlumniRegistrationModal } from "@/components/sections/AlumniRegistrationModal";

export function Alumni({ alumni }: { alumni: Alumnus[] }) {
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
        <SectionTitle kicker="গর্বিত প্রাক্তন শিক্ষার্থী" title="আলোকদিয়ার তারকারা" />
        <Button
          onClick={() => setModalOpen(true)}
          className="gap-2 rounded-xl px-5 py-2.5 font-semibold shadow-sm hover:shadow-md transition-all self-start sm:self-auto"
        >
          <GraduationCap className="h-5 w-5" />
          {localized("প্রাক্তন শিক্ষার্থী নিবন্ধন", "Alumni Registration")}
        </Button>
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
                {(localized(a.name, a.nameEn) || "").replace(/ \d+$/, "")}{" "}
                {(localized(a.name, a.nameEn) || "").match(/ \d+$/)?.[0] ?? ""}
              </h3>
              <p className="text-sm text-muted-foreground">{localized(a.university, a.universityEn)}</p>
              <p className="mt-1 text-xs font-semibold text-secondary">
                {localized("ব্যাচ", "Batch")} {(localized(a.batch, a.batchEn) || "").match(/\d+$/)?.[0] ?? ""}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* Call to action invitation banner */}
      <div className="mx-auto max-w-7xl px-4 mt-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-6 md:p-7">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <GraduationCap className="h-7 w-7" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-foreground">
                {localized("আপনিও কি আলোকদিয়ার প্রাক্তন শিক্ষার্থী?", "Are you an alumnus of Alokdia?")}
              </h4>
              <p className="text-sm text-muted-foreground mt-0.5">
                {localized(
                  "আমাদের ডাটাবেসে আপনার বর্তমান তথ্য যুক্ত করে সাবেক সহপাঠীদের সাথে সংযুক্ত থাকুন।",
                  "Register your details to stay connected with your batchmates and school.",
                )}
              </p>
            </div>
          </div>
          <Button
            onClick={() => setModalOpen(true)}
            variant="outline"
            className="shrink-0 gap-2 rounded-xl border-primary bg-background text-primary hover:bg-primary hover:text-primary-foreground font-semibold"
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
