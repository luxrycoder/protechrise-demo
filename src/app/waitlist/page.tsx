import type { Metadata } from "next";
import { WaitlistForm } from "@/components/waitlist-form";
import { loadTracks } from "@/lib/tracks";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Join the waitlist",
  description: "Leave your email to hear when the next ProTech Rise Academy scholarship cohort opens.",
};

export default async function WaitlistPage() {
  const data = await loadTracks();
  const trackNames = (data?.tracks ?? []).map((t) => t.name);

  return (
    <section className="sec" aria-labelledby="waitlist-title">
      <div className="container">
        <h1 id="waitlist-title" className="sec-title">
          Join the waitlist
        </h1>
        <p style={{ margin: "16px 0 28px", maxWidth: "52ch", color: "var(--color-muted)", fontSize: "1.05rem" }}>
          Leave your email and we&apos;ll notify you as soon as scholarship applications open for the next cohort.
        </p>
        <WaitlistForm tracks={trackNames} />
      </div>
    </section>
  );
}
