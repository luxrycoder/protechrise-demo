import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { NhShell } from "@/components/new-home/shell";
import { DemoBadge } from "@/components/track/demo-badge";
import { StickyApplyBar } from "@/components/track/sticky-apply-bar";
import { DEMO_REVIEWS } from "@/content/demo/reviews";
import { DEMO_TUTORS } from "@/content/demo/tutors";
import { TESTIMONIALS } from "@/content/testimonials";
import { pitchFor } from "@/content/track-pitches";
import { demoContentEnabled, reviewsFor } from "@/lib/demo";
import { parseEnv } from "@/lib/env";
import { loadPublicFee } from "@/lib/fee";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd, courseJsonLd } from "@/lib/json-ld";
import { loadTracks } from "@/lib/new-home/data";
import { STAGES, safeColor, trackPhoto, weekSpan } from "@/lib/new-home/tracks";
import { absoluteUrl, loadSiteConfig } from "@/lib/site-config";
import { initialsOf } from "@/lib/track-filters";

// Tracks, the fee and whether applications are open are live server data, so this renders per request.
export const dynamic = "force-dynamic";

const RELATED_LIMIT = 3;
const PROVIDER_NAME = "ProTech Rise Academy";

// What every track includes. Each line restates something the site already promises (home.ts process and the facts).
const FEATURES = [
  "Live classes in the evenings, 3 months, 100% online",
  "Tuition funded by the scholarship",
  "A certificate on completion",
  "Interview coaching and employer introductions",
  "A portfolio of real projects",
  "No experience needed: every track starts from the fundamentals",
] as const;

type Params = { readonly params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const track = (await loadTracks()).tracks.find((t) => t.slug === slug);
  if (!track) return { title: "Track" };
  return {
    title: track.name,
    description: track.blurb || `${track.name}: a 3-month, live online track at ${PROVIDER_NAME}.`,
  };
}

export default async function TrackPage({ params }: Params) {
  const { slug } = await params;
  const [data, fee] = await Promise.all([loadTracks(), loadPublicFee()]);
  const track = data.tracks.find((t) => t.slug === slug);
  if (!track) notFound();

  const { siteUrl } = loadSiteConfig();
  const related = data.tracks.filter((t) => t.slug !== slug && t.category === track.category).slice(0, RELATED_LIMIT);
  const pitch = pitchFor(track.slug);
  const demo = demoContentEnabled(parseEnv(process.env).noindex);
  const tutors = demo ? DEMO_TUTORS.filter((t) => t.trackSlug === track.slug) : [];
  const reviews = reviewsFor(track.slug, TESTIMONIALS, DEMO_REVIEWS, demo);
  const climb = STAGES.map((st, k) => ({ ...st, k, modules: track.modules.filter((m, j) => weekSpan(m, j).stage === k) })).filter((x) => x.modules.length);
  const facts: { label: string; value: string }[] = [
    ...(track.category ? [{ label: "Category", value: track.category }] : []),
    { label: "Level", value: "Beginner" },
    { label: "Format", value: "3 months, live evenings" },
    { label: "Delivery", value: "100% online" },
    { label: "Tuition", value: "Funded by the scholarship" },
    ...(fee ? [{ label: "Onboarding/certification fee", value: fee }] : []),
  ];
  const apply = `/apply?track=${encodeURIComponent(track.slug)}`;
  const jsonTrack = { name: track.name, slug: track.slug, category: track.category || null, blurb: track.blurb || null, color: null, sortOrder: 0 };

  return (
    <NhShell>
      <StickyApplyBar trackSlug={track.slug} trackName={track.name} />
      <section className="page-sec td-hero" style={{ "--c": safeColor(track.color) } as CSSProperties} aria-labelledby="track-title">
        <div className="wrap">
          <Link href="/tracks" className="td-back">← Back to tracks</Link>
          <div className="td-grid">
            <div className="td-left">
              {/* eslint-disable-next-line @next/next/no-img-element -- cover art sized by CSS */}
              <img className="td-art" src={trackPhoto(track.slug)} alt="" width={900} height={1200} />
              <ul className="td-strip" aria-label="Track highlights">
                <li>Certificate of completion</li>
                <li>12 weeks{track.modules.length ? ` · ${track.modules.length} modules` : ""}</li>
                <li>100% online · live evenings</li>
              </ul>
            </div>
            <div className="td-side">
              <span className="td-tag">{track.category || "Career track"}</span>
              <h1 id="track-title">{track.name}</h1>
              {track.blurb ? <p className="td-lede">{track.blurb}</p> : null}
              <p className="td-meta">
                <span>12 weeks</span>
                {track.modules.length ? <span>{track.modules.length} modules</span> : null}
                <span>Beginner friendly</span>
              </p>
              <p className="td-price"><b>Scholarship-funded</b>{fee ? <span>+ {fee} onboarding fee</span> : null}</p>
              <Link href={apply} className="btn btn-primary td-buy">Apply for this track →</Link>
              <div className="td-box">
                <span className="td-tag td-tag-sm">The scholarship</span>
                <p>Your tuition is covered. No experience needed: every track starts from the fundamentals.</p>
                <Link href="/new-home#how-it-works" className="td-link">How it works</Link>
                <Link href="/tracks" className="btn td-alt">Compare all tracks</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" aria-label="Track details">
        <div className="wrap">
          <dl className="td-facts">
            {facts.map((f) => (
              <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
            ))}
          </dl>
          {pitch ? (
            <div className="td-pitch">
              <div><h2>About this track</h2><p>{pitch.learn}</p></div>
              <div><h2>Who it&apos;s for</h2><p>{pitch.who}</p></div>
            </div>
          ) : null}
        </div>
      </section>

      {climb.length ? (
        <section className="sec" aria-labelledby="curriculum-title">
          <div className="wrap faq-wrap">
            <header className="sec-head">
              <span className="label">Curriculum</span>
              <h2 id="curriculum-title">What You&apos;ll Learn</h2>
              <p>From beginner to expert in 12 weeks.</p>
            </header>
            {climb.map((st) => (
              <div key={st.k} className="td-stage">
                <p className="td-stage-hd"><b>{st.name}</b><small>{st.weeks}</small></p>
                <div className="faq-list">
                  {st.modules.map((m) => (
                    <details key={m.title} className="faq-item">
                      <summary className="faq-q">{m.title}</summary>
                      <div className="faq-a">
                        {m.summary ? <p>{m.summary}</p> : null}
                        {m.topics?.length ? <ul>{m.topics.map((x) => <li key={x}>{x}</li>)}</ul> : null}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tutors.length > 0 ? (
        <section className="sec" aria-labelledby="tutors-title">
          <div className="wrap">
            <header className="sec-head"><h2 id="tutors-title">Meet your {tutors.length > 1 ? "tutors" : "tutor"}</h2></header>
            <ul className="td-cards">
              {tutors.map((t) => (
                <li key={t.name} className="td-card">
                  <span className="td-avatar" aria-hidden="true">{initialsOf(t.name)}</span>
                  <div><b>{t.name} <DemoBadge /></b><small>{t.role}</small><p>{t.bio}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {reviews.length > 0 ? (
        <section className="sec" aria-labelledby="reviews-title">
          <div className="wrap">
            <header className="sec-head"><h2 id="reviews-title">What students say</h2></header>
            <ul className="td-cards">
              {reviews.map((r) => (
                <li key={`${r.name}-${r.quote}`} className="td-card">
                  <figure>
                    {r.demo ? <p role="img" aria-label="5 out of 5 stars (demo)">★★★★★</p> : null}
                    <blockquote>“{r.quote}”</blockquote>
                    <figcaption>
                      <b>{r.name}</b> <small>{r.role}</small> {r.demo ? <DemoBadge /> : null}
                      {r.source ? <> <a href={r.source.url} rel="noopener noreferrer" target="_blank">View post</a></> : null}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="sec" aria-labelledby="included-title">
        <div className="wrap">
          <header className="sec-head"><h2 id="included-title">What&apos;s included</h2></header>
          <ul className="td-incl">
            {FEATURES.map((f) => (<li key={f}><span aria-hidden="true">✓</span>{f}</li>))}
          </ul>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="sec" aria-labelledby="related-title">
          <div className="wrap">
            <header className="sec-head"><h2 id="related-title">More in {track.category}</h2></header>
            <ul className="td-cards">
              {related.map((t) => (
                <li key={t.slug} className="td-card">
                  <Link href={`/tracks/${encodeURIComponent(t.slug)}`}><b>{t.name}</b>{t.blurb ? <p>{t.blurb}</p> : null}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="sec" aria-labelledby="cta-title">
        <div className="wrap td-cta">
          <h2 id="cta-title">Ready to start {track.name}?</h2>
          <p>{data.isOpen ? "Applications are open for the next cohort." : "Apply and we will keep you posted on the next cohort."}</p>
          <Link href={apply} className="btn btn-primary">Apply for this track →</Link>
        </div>
      </section>

      <JsonLd data={courseJsonLd(jsonTrack, PROVIDER_NAME)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: absoluteUrl(siteUrl, "/") },
          { name: "Tracks", url: absoluteUrl(siteUrl, "/tracks") },
          { name: track.name, url: absoluteUrl(siteUrl, `/tracks/${encodeURIComponent(track.slug)}`) },
        ])}
      />
    </NhShell>
  );
}
