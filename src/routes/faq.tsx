import { createFileRoute } from "@tanstack/react-router";
import { HelpCircle } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQ_ITEMS } from "@/data/schoolData";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/faq")({
  head: () => ({ meta: [{ title: "সচরাচর জিজ্ঞাসা (FAQ) | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: FaqPage,
});

function FaqPage() {
  const { localized } = useLanguage();

  return (
    <ContentPage
      title="সচরাচর জিজ্ঞাসা (FAQ)"
      titleEn="Frequently Asked Questions"
      intro="ভর্তি, ক্লাস রুটিন, ফলাফল এবং পোর্টাল ব্যবহার সংক্রান্ত সাধারণ প্রশ্নের উত্তর।"
      introEn="Answers to common questions about admission, routines, results, and portal access."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl">
          <div className="dashboard-panel dashboard-panel-accent p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <HelpCircle className="h-7 w-7 text-primary" />
              <h2 className="text-2xl font-bold text-primary">
                {localized("সাধারণ প্রশ্নাবলি", "Common Questions")}
              </h2>
            </div>
            <Accordion type="single" collapsible className="w-full">
              {FAQ_ITEMS.map((item, idx) => (
                <AccordionItem key={idx} value={`faq-${idx}`}>
                  <AccordionTrigger className="text-left font-bold">
                    {localized(item.qBn, item.qEn)}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {localized(item.aBn, item.aEn)}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </ContentPage>
  );
}
