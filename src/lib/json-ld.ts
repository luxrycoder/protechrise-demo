import type { FaqItem } from "@/content/types";
import { fillFeeToken } from "@/lib/fee";
import { stripInlineHtml } from "@/lib/inline-html";

export function faqJsonLd(items: readonly FaqItem[], fee: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: stripInlineHtml(fillFeeToken(item.answer.join(" "), fee)),
      },
    })),
  };
}

/** JSON for a <script type="application/ld+json"> tag; "<" is escaped so content can never close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
