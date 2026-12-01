import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Compass } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/sitemap")({
  head: () => ({ meta: [{ title: "সাইটম্যাপ | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: SitemapPage,
});

function SitemapPage() {
  const { localized } = useLanguage();

  const groups = [
    {
      titleBn: "প্রধান ও পরিচিতি",
      titleEn: "General & About",
      links: [
        { to: "/", bn: "হোমপেজ", en: "Homepage" },
        { to: "/about-us", bn: "আমাদের সম্পর্কে", en: "About School" },
        { to: "/teachers", bn: "শিক্ষক ও কর্মচারী ডিরেক্টরি", en: "Teachers & Staff Directory" },
        { to: "/contact-us", bn: "যোগাযোগ ও মানচিত্র", en: "Contact & Map" },
        { to: "/faq", bn: "সচরাচর জিজ্ঞাসা (FAQ)", en: "FAQ" },
      ],
    },
    {
      titleBn: "একাডেমিক ও ভর্তি",
      titleEn: "Academics & Admission",
      links: [
        { to: "/admission", bn: "ভর্তি ও অনলাইন আবেদন", en: "Admission & Online Apply" },
        { to: "/academic-program", bn: "শিক্ষাক্রম ও সিলেবাস", en: "Curriculum & Syllabus" },
        { to: "/class-routine", bn: "ক্লাস ও পরীক্ষার রুটিন", en: "Class & Exam Routine" },
        { to: "/academic-calendar", bn: "একাডেমিক ক্যালেন্ডার", en: "Academic Calendar" },
        { to: "/results", bn: "ফলাফল ও মার্কশিট", en: "Results & Marksheet" },
        { to: "/rules", bn: "বিদ্যালয়ের নিয়মাবলি", en: "School Rules" },
        { to: "/downloads", bn: "ডাউনলোড কেন্দ্র", en: "Download Center" },
      ],
    },
    {
      titleBn: "সুবিধাসমূহ, মিডিয়া ও পোর্টাল",
      titleEn: "Facilities, Media & Portals",
      links: [
        { to: "/notices", bn: "সকল নোটিশ", en: "All Notices" },
        { to: "/news-events", bn: "সংবাদ ও অনুষ্ঠান", en: "News & Events" },
        { to: "/gallery", bn: "ফটো গ্যালারি", en: "Photo Gallery" },
        { to: "/video-gallery", bn: "ভিডিও গ্যালারি", en: "Video Gallery" },
        { to: "/library", bn: "পাঠাগার ও বই তালিকা", en: "Library & Book Catalogue" },
        { to: "/science-lab", bn: "বিজ্ঞানাগার ও আইসিটি ল্যাব", en: "Science & ICT Lab" },
        { to: "/sports", bn: "খেলাধুলা", en: "Sports" },
        { to: "/clubs", bn: "ক্লাব ও সহশিক্ষা", en: "Clubs" },
        { to: "/portal", bn: "শিক্ষক / শিক্ষার্থী / অভিভাবক পোর্টাল", en: "Teacher / Student / Parent Portal" },
        { to: "/admin", bn: "এডমিন প্যানেল", en: "Admin Panel" },
        { to: "/privacy-policy", bn: "গোপনীয়তা নীতি", en: "Privacy Policy" },
        { to: "/terms", bn: "শর্তাবলি", en: "Terms & Conditions" },
      ],
    },
  ];

  return (
    <ContentPage
      title="সাইটম্যাপ"
      titleEn="Sitemap"
      intro="ওয়েবসাইটের সকল পেজ ও সেবার সম্পূর্ণ তালিকা।"
      introEn="Complete directory of all public pages and portals on this website."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          {groups.map((group) => (
            <article key={group.titleEn} className="dashboard-panel dashboard-panel-accent p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-primary">
                <Compass className="h-5 w-5" />
                {localized(group.titleBn, group.titleEn)}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {group.links.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex items-center gap-2 font-medium text-foreground hover:text-primary"
                    >
                      <ArrowRight className="h-3.5 w-3.5 text-secondary" />
                      {localized(item.bn, item.en)}
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>
    </ContentPage>
  );
}
