import type { Metadata } from "next";
import Link from "next/link";
import { NhShell } from "@/components/new-home/shell";
import { TrackCards } from "@/components/new-home/track-cards";
import { loadTracks } from "@/lib/new-home/data";

// Tracks are live server data, so this renders per request.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All tracks",
  description: "Every career-focused track at ProTech Rise Academy: 3 months, live online in the evenings.",
};

/** Every track, with the category filter. The homepage only shows a rail and links here. */
export default async function TracksPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ tracks }, { category }] = await Promise.all([loadTracks(), searchParams]);
  const initial = category && tracks.some((t) => t.category === category) ? category : "All";
  return (
    <NhShell>
      <section className="sec page-sec" aria-labelledby="all-tracks-title">
        <div className="wrap">
          <header className="sec-head">
            <span className="label">Curriculum</span>
            <h2 id="all-tracks-title">All Career-Focused Tracks</h2>
            <p>{tracks.length} tracks, each a 12-week route from beginner to job-ready. Hover a track (or tap it) to see the route.</p>
          </header>
          <TrackCards tracks={tracks} all={tracks} mode="grid" label="All tracks" initialFilter={initial} />
          <p className="faq-cta">Not sure where to start? <Link href="/find-my-track">Find your track →</Link></p>
        </div>
      </section>
    </NhShell>
  );
}
