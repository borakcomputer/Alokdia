import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, Sparkles } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { CLUBS_DATA } from "@/data/schoolData";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/clubs")({
  head: () => ({ meta: [{ title: "ক্লাব ও সহশিক্ষা কার্যক্রম | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: ClubsPage,
});

function ClubsPage() {
  const { localized } = useLanguage();

  return (
    <ContentPage
      title="ক্লাব ও সহশিক্ষা কার্যক্রম"
      titleEn="Clubs & Co-Curricular Activities"
      intro="পাঠ্যপুস্তকের পাশাপাশি শিক্ষার্থীদের সৃজনশীলতা, নেতৃত্ব ও সামাজিক দায়বদ্ধতা বিকাশের ক্লাবসমূহ।"
      introEn="Student clubs nurturing creativity, leadership, and community responsibility."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            {CLUBS_DATA.map((club) => (
              <article key={club.id} className="dashboard-panel overflow-hidden">
                <img
                  src={club.image}
                  alt={localized(club.nameBn, club.nameEn)}
                  className="aspect-video w-full object-cover"
                  loading="lazy"
                />
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-primary">
                      {localized(club.nameBn, club.nameEn)}
                    </h2>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/10 px-3 py-1 text-xs font-bold text-secondary">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {localized(club.scheduleBn, club.scheduleEn)}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {localized(club.summaryBn, club.summaryEn)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="dashboard-panel dashboard-panel-accent flex items-start gap-3 p-6">
            <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-primary" />
            <div>
              <h3 className="font-bold text-foreground">
                {localized("ক্লাবে যুক্ত হতে চান?", "Want to Join a Club?")}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {localized(
                  "৬ষ্ঠ থেকে ১০ম শ্রেণির শিক্ষার্থীরা শ্রেণি শিক্ষকের মাধ্যমে যেকোনো ক্লাবে নাম নিবন্ধন করতে পারবে।",
                  "Students from Class 6 to 10 may register for any active club through their class teacher.",
                )}
              </p>
            </div>
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
