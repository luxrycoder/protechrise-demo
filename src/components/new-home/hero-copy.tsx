import Link from "next/link";
import { HOME } from "@/content/home";

const { spots, cohortLabel } = HOME.campaign;

/** The hero's headline, pitch, actions and key facts (shared by the hero and the live 3D hero). */
export function HeroCopy({ trackCount }: { trackCount: number }) {
  return (
    <div className="hero-copy">
      <h1 className="hero-title">
        Build Skills That<br /> Shape Your <span className="hero-future"><span>Future.</span></span>
      </h1>
      <p className="hero-sub">
        Africa&apos;s scholarship-first tech academy. 3 intensive months of live classes, real mentors, and career support until you land your
        first role. Tuition funded by a scholarship.
      </p>
      <div className="hero-actions">
        <a className="btn btn-primary btn-lg" href="/apply">
          Apply Now <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
        <Link className="btn btn-ghost btn-lg" href="/sponsor">Become a Sponsor</Link>
      </div>
      <ul className="hero-facts" aria-label="Key facts">
        <li><b>{Number(spots).toLocaleString("en-US")}</b> scholarship spots</li>
        <li><b>{trackCount}</b> career tracks</li>
        <li><b>{cohortLabel}</b> cohort</li>
        <li><b>100%</b> online</li>
      </ul>
    </div>
  );
}
