import Link from "next/link";
import { Suspense } from "react";
import { FaqList } from "@/components/faq-list";
import { CtaBand } from "@/components/home/cta-band";
import { GlobalReach } from "@/components/home/global-reach";
import { Hero } from "@/components/home/hero";
import { ProcessSteps } from "@/components/home/process-steps";
import { SectionHeader } from "@/components/home/section-header";
import { Testimonials } from "@/components/home/testimonials";
import { TrackCatalogue } from "@/components/home/track-catalogue";
import { WhoItsFor } from "@/components/home/who-its-for";
import { JourneyScene } from "@/components/home/journey-scene";
import { HOME } from "@/content/home";
import { TESTIMONIALS } from "@/content/testimonials";
import { HOME_FAQ } from "@/content/home-faq";
import { JsonLd } from "@/components/json-ld";
import { loadApplicantCountries } from "@/lib/applicant-countries";
import { loadPublicTerms } from "@/lib/fee";
import { organizationJsonLd, websiteJsonLd } from "@/lib/json-ld";
import { loadSiteConfig } from "@/lib/site-config";
import { loadTracks } from "@/lib/tracks";
import styles from "@/components/home/home.module.css";

// Tracks, whether applications are open, and the fee are live server data, so this renders per request
// (each API call is cached for 60 seconds). If the API is down the page degrades instead of failing.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tracksData, terms, applicantCountries] = await Promise.all([
    loadTracks(),
    loadPublicTerms(),
    loadApplicantCountries(),
  ]);
  const tracks = tracksData?.tracks ?? [];
  const trackCount = tracks.length > 0 ? tracks.length : null;
  const isOpen = tracksData?.isOpen ?? false;
  const { siteUrl, siteName } = loadSiteConfig();

  return (
    <>
      <JsonLd data={organizationJsonLd(siteUrl, siteName)} />
      <JsonLd data={websiteJsonLd(siteUrl, siteName)} />
      <Hero isOpen={isOpen} trackCount={trackCount} />

      <JourneyScene />

      <section id="tracks" className="sec" aria-labelledby="tracks-title">
        <div className="container">
          <SectionHeader id="tracks-title" {...HOME.tracks} />
          {tracks.length > 0 ? (
            <Suspense fallback={null}>
              <TrackCatalogue tracks={tracks} />
            </Suspense>
          ) : (
            <p className={styles.unavailable}>{HOME.tracks.unavailable}</p>
          )}
          <p className={styles.note}>{HOME.tracks.note}</p>
          {tracks.length > 0 ? (
            <p className={styles.finderLink}>
              Not sure where to start? <Link href="/find-my-track">Find your track →</Link>
            </p>
          ) : null}
        </div>
      </section>

      <GlobalReach data={applicantCountries} />

      <section id="how-it-works" className={`sec ${styles.washed}`} aria-labelledby="process-title">
        <div className="container">
          <SectionHeader id="process-title" {...HOME.process} />
          <ProcessSteps />
        </div>
      </section>

      <section className="sec" aria-labelledby="community-title">
        <div className="container">
          <SectionHeader id="community-title" {...HOME.community} />
        </div>
      </section>

      <section id="scholars" className={`sec ${styles.cool}`} aria-labelledby="scholars-title">
        <div className="container">
          <SectionHeader id="scholars-title" {...HOME.testimonials} />
          <Testimonials items={TESTIMONIALS} />
        </div>
      </section>

      <section className="sec" aria-labelledby="who-title">
        <div className="container">
          <SectionHeader id="who-title" {...HOME.whoItsFor} />
          <WhoItsFor />
        </div>
      </section>

      <section className="sec" aria-labelledby="faq-title">
        <div className="container" style={{ maxWidth: 820 }}>
          <SectionHeader id="faq-title" label={HOME.faq.label} title={HOME.faq.title} sub={HOME.faq.sub} />
          <FaqList items={HOME_FAQ} terms={terms} />
          <Link href="/faq" className={styles.moreLink}>
            {HOME.faq.more} →
          </Link>
        </div>
      </section>

      <CtaBand isOpen={isOpen} />
    </>
  );
}
