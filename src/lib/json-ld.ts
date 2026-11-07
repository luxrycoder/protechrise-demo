import type { FaqItem } from "@/content/types";
import { fillFeeToken } from "@/lib/fee";
import { stripInlineHtml } from "@/lib/inline-html";
import type { Track } from "@/lib/track-filters";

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

/** schema.org Course for a track. Facts come from the programme copy: online, three months. */
export function courseJsonLd(track: Track, providerName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    name: track.name,
    ...(track.blurb ? { description: track.blurb } : {}),
    courseMode: "Online",
    timeRequired: "P3M",
    provider: { "@type": "Organization", name: providerName },
  };
}

/** JSON for a <script type="application/ld+json"> tag; "<" is escaped so content can never close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
