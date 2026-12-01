import { createFileRoute } from "@tanstack/react-router";
import { Award, Medal, Trophy, Users } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { SPORTS_GALLERY } from "@/data/schoolData";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/sports")({
  head: () => ({ meta: [{ title: "খেলাধুলা ও ক্রীড়া | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: SportsPage,
});

function SportsPage() {
  const { localized } = useLanguage();

  const sportsItems = [
    {
      icon: Trophy,
      titleBn: "বার্ষিক ক্রীড়া প্রতিযোগিতা",
      titleEn: "Annual Athletics & Sports Day",
      descBn: "দৌড়, দীর্ঘ লম্ফ, উচ্চ লম্ফ, গোলক নিক্ষেপ, কুচকাওয়াজ ও যেমন খুশি তেমন সাজসহ বর্ণাঢ্য আয়োজন।",
      descEn: "Track and field events, march-past parade, and cultural dress displays.",
    },
    {
      icon: Users,
      titleBn: "দলীয় খেলাধুলা ও আন্তঃশ্রেণি ম্যাচ",
      titleEn: "Team Sports & Inter-Class Matches",
      descBn: "ফুটবল, ক্রিকেট, ভলিবল ও ব্যাডমিন্টন প্রতিযোগিতার মাধ্যমে দলগত চেতনা ও শারীরিক সুস্থতা বৃদ্ধি।",
      descEn: "Football, cricket, volleyball, and badminton promoting teamwork and physical fitness.",
    },
    {
      icon: Medal,
      titleBn: "প্রাতঃকালীন পিটি ও শৃঙ্খলা",
      titleEn: "Morning PT & Physical Drills",
      descBn: "দৈনিক সমাবেশে শারীরিক কসরত, জাতীয় সংগীত পরিবেশন ও শৃঙ্খলা অনুশীলন।",
      descEn: "Daily morning assembly physical exercises, national anthem, and parade discipline.",
    },
    {
      icon: Award,
      titleBn: "পুরস্কার ও সম্মাননা",
      titleEn: "Awards & Recognition",
      descBn: "বিজয়ী শিক্ষার্থীদের মাঝে অতিথিদের উপস্থিতিতে পদক, সনদ ও ট্রফি প্রদান।",
      descEn: "Medals, certificates, and trophies awarded to winners by school guests.",
    },
  ];

  return (
    <ContentPage
      title="খেলাধুলা ও ক্রীড়া কার্যক্রম"
      titleEn="Sports & Athletics"
      intro="শারীরিক সুস্থতা, দলগত নেতৃত্ব ও শৃঙ্খলা গঠনে আলোকদিয়া উচ্চ বিদ্যালয়ের ক্রীড়া আয়োজন।"
      introEn="Developing physical fitness, teamwork, and sportsmanship at Alokdia High School."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-10">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {sportsItems.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.titleEn} className="dashboard-panel p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h2 className="mt-4 text-lg font-bold">{localized(item.titleBn, item.titleEn)}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">{localized(item.descBn, item.descEn)}</p>
                </article>
              );
            })}
          </div>

          <div>
            <h2 className="text-2xl font-bold text-primary">
              {localized("ক্রীড়া ও পুরস্কারের মুহূর্তসমূহ", "Sports & Award Moments")}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SPORTS_GALLERY.map((photo) => (
                <figure key={photo.captionEn} className="dashboard-panel overflow-hidden">
                  <img
                    src={photo.image}
                    alt={localized(photo.captionBn, photo.captionEn)}
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                  <figcaption className="p-4 text-sm font-semibold">
                    {localized(photo.captionBn, photo.captionEn)}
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
