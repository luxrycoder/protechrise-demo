import type { Metadata } from "next";
import { FaqList } from "@/components/faq-list";
import { InlineHtml } from "@/components/inline-html";
import { NhShell } from "@/components/new-home/shell";
import { FAQ } from "@/content/faq";
import { loadPublicTerms } from "@/lib/fee";
import { JsonLd } from "@/components/json-ld";
import { faqJsonLd } from "@/lib/json-ld";

// The fee is a live server setting, so this page renders per request (the API call itself is cached 60s).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Everything you need to know about the scholarship, the tracks, the schedule, and what happens after you apply.",
};

export default async function FaqPage() {
  const terms = await loadPublicTerms();

  return (
    <NhShell>
      <section className="sec page-sec" aria-labelledby="faq-title">
        <div className="wrap faq-wrap">
          <header className="sec-head">
            <span className="label">{FAQ.eyebrow}</span>
            <h2 id="faq-title">{FAQ.heading}</h2>
            <InlineHtml as="p" html={FAQ.intro} />
          </header>
          <FaqList items={FAQ.items} terms={terms} themed />
          <div className="faq-cta">
            <InlineHtml as="p" html={FAQ.footer.text} />
            <a className="btn btn-primary" href={FAQ.footer.ctaHref}>{FAQ.footer.ctaLabel}</a>
          </div>
        </div>
        <JsonLd data={faqJsonLd(FAQ.items, terms)} />
      </section>
    </NhShell>
  );
}
