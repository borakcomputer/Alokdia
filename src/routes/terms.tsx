import { createFileRoute } from "@tanstack/react-router";
import { FileCheck2 } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "শর্তাবলি | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: TermsPage,
});

function TermsPage() {
  const { localized } = useLanguage();

  return (
    <ContentPage
      title="ব্যবহারের শর্তাবলি"
      titleEn="Terms & Conditions"
      intro="আলোকদিয়া উচ্চ বিদ্যালয় ওয়েবসাইট ও অনলাইন পোর্টাল ব্যবহারের শর্তাবলি।"
      introEn="Terms governing the use of the Alokdia High School website and online portals."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <article className="dashboard-panel dashboard-panel-accent space-y-4 p-6 sm:p-8 text-sm leading-relaxed text-muted-foreground">
            <div className="flex items-center gap-3 text-primary">
              <FileCheck2 className="h-7 w-7" />
              <h2 className="text-2xl font-bold">{localized("সেবা ও পোর্টাল ব্যবহারের শর্ত", "Portal & Website Terms")}</h2>
            </div>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                {localized(
                  "ওয়েবসাইটে প্রকাশিত নোটিশ, রুটিন ও ক্যালেন্ডার বিদ্যালয় কর্তৃপক্ষের অনুমোদন সাপেক্ষে হালনাগাদ করা হয়।",
                  "Published notices, routines, and academic calendars are updated under school administration authority.",
                )}
              </li>
              <li>
                {localized(
                  "শিক্ষার্থী, অভিভাবক ও শিক্ষক পোর্টালের লগইন তথ্য গোপন রাখা ব্যবহারকারীর নিজ দায়িত্ব।",
                  "Users are responsible for keeping their portal login credentials confidential.",
                )}
              </li>
              <li>
                {localized(
                  "ভুল বা অসত্য তথ্য প্রদান করে ভর্তির আবেদন করলে বিদ্যালয় কর্তৃপক্ষ আবেদন বাতিল করার অধিকার সংরক্ষণ করে।",
                  "The school administration reserves the right to reject admission applications containing inaccurate information.",
                )}
              </li>
            </ul>
          </article>
        </div>
      </section>
    </ContentPage>
  );
}
