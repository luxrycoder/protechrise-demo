import type { Metadata } from "next";
import { NewsletterUnsubscribeView } from "@/features/newsletter/unsubscribe-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Newsletter unsubscribe",
  description: "Stop receiving ProTech Rise Academy newsletters.",
  robots: { index: false, follow: false },
};

type Props = {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewsletterUnsubscribePage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = params.token;
  const token = typeof raw === "string" ? raw : Array.isArray(raw) ? (raw[0] ?? "") : "";

  return (
    <section className="sec">
      <div className="container">
        <NewsletterUnsubscribeView token={token} />
      </div>
    </section>
  );
}
