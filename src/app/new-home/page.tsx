import type { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { CtaPhone } from "@/components/new-home/cta-phone";
import { LiveHero } from "@/components/new-home/live-hero";
import { ReachHub } from "@/components/new-home/reach-hub";
import { StoryWall } from "@/components/new-home/story-wall";
import { TrackCards } from "@/components/new-home/track-cards";
import { TESTIMONIALS } from "@/content/new-home/testimonials";
import { loadFee, loadReach, loadTracks } from "@/lib/new-home/data";
import "./new-home.css";

// The new home page's own display and label faces (the body text is the site's Inter, from the root layout).
const disp = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-disp", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = { title: "New home (preview)", robots: { index: false, follow: false } };

/** A preview of the new home page, from protechrise-landing-next: the live 3D hero and the Process, the track cards,
 *  where applicants come from, and the learner stories. Everything on it is scoped under .new-home, so the rest of the
 *  site is untouched; the current home page stays at /. */
export default async function NewHomePreview() {
  const [{ tracks, isOpen }, fee, reach] = await Promise.all([loadTracks(), loadFee(), loadReach()]);
  return (
    <div className={`new-home ${disp.variable} ${mono.variable}`}>
      <LiveHero fee={fee.fee} trackCount={tracks.length} />
      <section className="tracks" id="tracks" aria-labelledby="tracks-title">
        <div className="wrap">
          <header className="sec-head">
            <span className="label">Curriculum</span>
            <h2 id="tracks-title">Explore Our Career-Focused Tracks</h2>
            <p>{tracks.length} tracks, each a 12-week route from beginner to job-ready. Hover a track (or tap it) to see the route.</p>
          </header>
          <TrackCards tracks={tracks} all={tracks} mode="rail" glide seeAll depth label="Tracks" />
        </div>
      </section>
      <ReachHub reach={reach} />
      <section className="sec" id="scholars" aria-labelledby="scholars-title">
        <div className="wrap">
          <header className="sec-head">
            <span className="label">Learner Stories</span>
            <h2 id="scholars-title">What Our Scholars Say</h2>
            <p>Real posts from students at ProTech Rise Academy. Drag the wall to look through them.</p>
          </header>
        </div>
        <StoryWall items={TESTIMONIALS} pop />
      </section>
      <CtaPhone fee={fee.fee} isOpen={isOpen} />
    </div>
  );
}
