import { createFileRoute } from "@tanstack/react-router";
import { Atom, CheckCircle2, Cpu, FlaskConical, Microscope, ShieldAlert } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { classroom, computerClass } from "@/data/photos";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/science-lab")({
  head: () => ({ meta: [{ title: "বিজ্ঞানাগার ও কম্পিউটার ল্যাব | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: ScienceLabPage,
});

function ScienceLabPage() {
  const { localized } = useLanguage();

  const labs = [
    {
      icon: Microscope,
      titleBn: "পদার্থ, রসায়ন ও জীববিজ্ঞান ল্যাব",
      titleEn: "Physics, Chemistry & Biology Lab",
      image: classroom,
      pointsBn: [
        "এসএসসি ও মাধ্যমিক ব্যবহারিক পাঠ্যক্রম অনুযায়ী পরিমাপ যন্ত্র, অণুবীক্ষণ যন্ত্র ও প্রদর্শনী সামগ্রী।",
        "বিষয়ভিত্তিক শিক্ষকের প্রত্যক্ষ তত্ত্বাবধানে হাতে-কলমে পরীক্ষা ও নোটবুক মূল্যায়ন।",
        "ব্যবহারিক ক্লাসের সময় নিরাপত্তামূলক নির্দেশনা ও পরিচ্ছন্নতা অনুসরণ।",
      ],
      pointsEn: [
        "Apparatus, microscopes, and demonstration kits supporting secondary science practicals.",
        "Hands-on experiments and lab notebook review under subject teacher supervision.",
        "Strict adherence to laboratory safety and cleanliness protocols.",
      ],
    },
    {
      icon: Cpu,
      titleBn: "কম্পিউটার ও আইসিটি ল্যাব",
      titleEn: "Computer & ICT Lab",
      image: computerClass,
      pointsBn: [
        "ল্যাপটপ ও মাল্টিমিডিয়া প্রজেক্টরের মাধ্যমে ৬ষ্ঠ–১০ম শ্রেণির আইসিটি ব্যবহারিক ক্লাস।",
        "বাংলা ও ইংরেজি টাইপিং, ডকুমেন্ট তৈরি, স্প্রেডশিট ও নিরাপদ ডিজিটাল শিক্ষা।",
        "শিক্ষক প্রশিক্ষণ ও ডিজিটাল কন্টেন্টভিত্তিক শ্রেণি পাঠদানে ব্যবহার।",
      ],
      pointsEn: [
        "Practical ICT sessions using laptops and multimedia equipment for Classes 6–10.",
        "Hands-on training in typing, document formatting, spreadsheets, and safe digital skills.",
        "Used for multimedia-assisted lessons and digital learning activities.",
      ],
    },
  ];

  return (
    <ContentPage
      title="বিজ্ঞানাগার ও কম্পিউটার ল্যাব"
      titleEn="Science Lab & ICT Lab"
      intro="তত্ত্বীয় শিক্ষার পাশাপাশি হাতে-কলমে বিজ্ঞান ও তথ্যপ্রযুক্তি শেখার আধুনিক পরিবেশ।"
      introEn="Practical science laboratories and hands-on ICT learning facilities."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {labs.map((lab) => {
              const Icon = lab.icon;
              return (
                <article key={lab.titleEn} className="dashboard-panel overflow-hidden">
                  <img
                    src={lab.image}
                    alt={localized(lab.titleBn, lab.titleEn)}
                    className="aspect-video w-full object-cover"
                  />
                  <div className="p-6">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-6 w-6" />
                      </span>
                      <h2 className="text-xl font-bold text-primary">
                        {localized(lab.titleBn, lab.titleEn)}
                      </h2>
                    </div>
                    <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                      {lab.pointsBn.map((p, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          <span>{localized(p, lab.pointsEn[idx])}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="dashboard-panel p-5">
              <Atom className="h-7 w-7 text-primary" />
              <h3 className="mt-3 font-bold">{localized("ব্যবহারিক মূল্যায়ন", "Practical Assessment")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {localized("বোর্ড পরীক্ষার নিয়ম অনুযায়ী ব্যবহারিক খাতা ও মৌখিক পরীক্ষা সম্পন্ন করা হয়।", "Practical notebooks and viva assessments follow board standards.")}
              </p>
            </div>
            <div className="dashboard-panel p-5">
              <FlaskConical className="h-7 w-7 text-secondary" />
              <h3 className="mt-3 font-bold">{localized("বিজ্ঞান মেলা প্রস্তুতি", "Science Fair Prep")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {localized("উপজেলা ও জেলা বিজ্ঞান মেলায় অংশগ্রহণের জন্য শিক্ষার্থীদের প্রজেক্ট সহায়তা দেওয়া হয়।", "Students receive mentoring for upazila and district science fair projects.")}
              </p>
            </div>
            <div className="dashboard-panel p-5">
              <ShieldAlert className="h-7 w-7 text-amber-600" />
              <h3 className="mt-3 font-bold">{localized("ল্যাব নিরাপত্তা", "Lab Safety")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {localized("শিক্ষকের অনুমতি ছাড়া কোনো যন্ত্রপাতি বা রাসায়নিক ব্যবহার করা নিষিদ্ধ।", "Equipment and chemicals may only be handled with teacher authorization.")}
              </p>
            </div>
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
