import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Bus, Droplets, FlaskConical, ShieldCheck, Trophy } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { CAMPUS_GALLERY } from "@/data/schoolData";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/facilities")({
  head: () => ({ meta: [{ title: "সুবিধাসমূহ ও ক্যাম্পাস | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: FacilitiesPage,
});

function FacilitiesPage() {
  const { localized } = useLanguage();
  const facilities = [
    { href: "/library", title: "পাঠাগার ও বই তালিকা", titleEn: "Library & Book Catalogue", icon: BookOpen },
    { href: "/science-lab", title: "বিজ্ঞানাগার ও কম্পিউটার ল্যাব", titleEn: "Science & ICT Lab", icon: FlaskConical },
    { href: "/sports", title: "খেলাধুলা ও মাঠ", titleEn: "Sports & Playground", icon: Trophy },
  ];

  const campusHighlights = [
    {
      icon: ShieldCheck,
      titleBn: "নিরাপদ ক্যাম্পাস ও শৃঙ্খলা",
      titleEn: "Safe & Disciplined Campus",
      descBn: "শিক্ষকদের নিয়মিত তত্ত্বাবধান, প্রাচীরবেষ্টিত প্রাঙ্গণ ও প্রাতঃকালীন সমাবেশ।",
      descEn: "Dedicated teacher supervision, walled campus grounds, and daily assembly.",
    },
    {
      icon: Droplets,
      titleBn: "বিশুদ্ধ পানীয় জল ও স্বাস্থ্যসম্মত স্যানিটেশন",
      titleEn: "Safe Drinking Water & Sanitation",
      descBn: "ছাত্র ও ছাত্রীদের জন্য পৃথক ও পরিচ্ছন্ন ওয়াশরুম এবং নিরাপদ পানির ব্যবস্থা।",
      descEn: "Separate clean washrooms for boys and girls alongside safe drinking water.",
    },
    {
      icon: Bus,
      titleBn: "যাতায়াত ও যোগাযোগ ব্যবস্থা",
      titleEn: "Commute & Transport Information",
      descBn: "সোনখোলা-আলোকদিয়া সড়ক সংলগ্ন অবস্থানের কারণে স্থানীয় যানবাহনে সহজে যাতায়াত করা যায়। নিজস্ব স্কুল বাস চালু থাকলে অফিস থেকে তা জানানো হয়।",
      descEn: "Located beside Sonkhula-Alokdia Road with easy local transit access. Please check with the school office regarding any dedicated transport.",
    },
  ];

  return (
    <ContentPage
      title="সুবিধাসমূহ ও ক্যাম্পাস"
      titleEn="Facilities & Campus"
      intro="বিদ্যালয়ের পাঠাগার, বিজ্ঞানাগার, আইসিটি ল্যাব, খেলাধুলা এবং নিরাপদ ক্যাম্পাস পরিবেশ।"
      introEn="Library, science & ICT labs, sports grounds, and campus safety facilities."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="grid gap-4 md:grid-cols-3">
            {facilities.map(({ href, title, titleEn, icon: Icon }) => (
              <a
                key={href}
                href={href}
                className="dashboard-panel flex items-center gap-4 p-6 font-bold hover:border-primary"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span>{localized(title, titleEn)}</span>
                <ArrowRight className="ml-auto h-5 w-5 text-primary" aria-hidden="true" />
              </a>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {campusHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.titleEn} className="dashboard-panel dashboard-panel-accent p-6">
                  <Icon className="h-8 w-8 text-primary" />
                  <h2 className="mt-4 text-lg font-bold">{localized(item.titleBn, item.titleEn)}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {localized(item.descBn, item.descEn)}
                  </p>
                </article>
              );
            })}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-primary">
              {localized("ক্যাম্পাস ও অবকাঠামো চিত্র", "Campus & Infrastructure")}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CAMPUS_GALLERY.map((item) => (
                <figure key={item.captionEn} className="dashboard-panel overflow-hidden">
                  <img
                    src={item.image}
                    alt={localized(item.captionBn, item.captionEn)}
                    className="aspect-video w-full object-cover"
                    loading="lazy"
                  />
                  <figcaption className="p-4 text-sm font-semibold">
                    {localized(item.captionBn, item.captionEn)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
