import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({ meta: [{ title: "গোপনীয়তা নীতি | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  const { localized } = useLanguage();

  return (
    <ContentPage
      title="গোপনীয়তা নীতি"
      titleEn="Privacy Policy"
      intro="শিক্ষার্থী, অভিভাবক ও শিক্ষকদের ব্যক্তিগত তথ্যের সুরক্ষা ও ব্যবহার নীতিমালা।"
      introEn="How student, guardian, and teacher information is protected and used."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl space-y-6">
          <article className="dashboard-panel dashboard-panel-accent space-y-4 p-6 sm:p-8 text-sm leading-relaxed text-muted-foreground">
            <div className="flex items-center gap-3 text-primary">
              <ShieldCheck className="h-7 w-7" />
              <h2 className="text-2xl font-bold">{localized("তথ্যের নিরাপত্তা ও গোপনীয়তা", "Data Protection & Privacy")}</h2>
            </div>
            <p>
              {localized(
                "আলোকদিয়া উচ্চ বিদ্যালয় শিক্ষার্থী, অভিভাবক, শিক্ষক ও প্রাক্তন শিক্ষার্থীদের ব্যক্তিগত তথ্যের গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ।",
                "Alokdia High School is committed to safeguarding the privacy of students, guardians, teachers, and alumni.",
              )}
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                {localized(
                  "শিক্ষার্থী ও অভিভাবকের ফোন নম্বর, ঠিকানা, জন্মতারিখ ও ফি সংক্রান্ত তথ্য পাবলিক ওয়েবসাইটে প্রদর্শিত হয় না; কেবল অনুমোদিত পোর্টাল ব্যবহারকারীরাই দেখতে পারেন।",
                  "Personal phone numbers, addresses, dates of birth, and fee records are never published on public pages and are restricted to authorized portal accounts.",
                )}
              </li>
              <li>
                {localized(
                  "অনলাইন ভর্তি আবেদন ও যোগাযোগ ফরমের তথ্য শুধুমাত্র বিদ্যালয়ের প্রশাসনিক যাচাই ও যোগাযোগের কাজে ব্যবহৃত হয়।",
                  "Information submitted through online admission and contact forms is used solely for school administration and official communication.",
                )}
              </li>
              <li>
                {localized(
                  "লগইন সেশন সুরক্ষিত HttpOnly কুকির মাধ্যমে পরিচালিত হয় এবং গুরুত্বপূর্ণ পরিবর্তনসমূহ Audit Log-এ সংরক্ষিত থাকে।",
                  "Login sessions use secure HttpOnly cookies and administrative actions are recorded in audit logs.",
                )}
              </li>
            </ul>
          </article>
        </div>
      </section>
    </ContentPage>
  );
}
