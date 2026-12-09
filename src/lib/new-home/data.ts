import { loadApplicantCountries } from "@/lib/applicant-countries";
import { loadPublicTerms } from "@/lib/fee";
import { loadTracks as loadLiveTracks } from "@/lib/tracks";
import { FEE } from "@/content/new-home/fee";
import { REACH } from "@/content/new-home/reach";
import { TRACKS } from "@/content/new-home/tracks";
import type { Fee, Reach, Track } from "@/content/new-home/types";

/* The /new-home preview's data: the site's own live loaders (tracks, fee, applicant countries), filled out with the
   bundled snapshot (each track's modules and photo) and falling back to it when the API is down. */

/** The tracks, and whether a cohort is taking applications (not when the API is down). */
export async function loadTracks(): Promise<{ tracks: Track[]; isOpen: boolean }> {
  const data = await loadLiveTracks();
  if (!data?.tracks.length) return { tracks: TRACKS, isOpen: false };
  const bySlug = new Map(TRACKS.map((t) => [t.slug, t]));
  const tracks = data.tracks.map((t) => {
    const known = bySlug.get(t.slug);
    return {
      slug: t.slug, name: t.name, category: t.category ?? known?.category ?? "", blurb: t.blurb ?? known?.blurb ?? "",
      color: `#${t.color ?? known?.color.replace("#", "") ?? "0E9F6E"}`,
      applied: t.enrolleeCount ?? known?.applied, modules: known?.modules ?? [],
    };
  });
  return { tracks, isOpen: data.isOpen };
}

export async function loadFee(): Promise<Fee> {
  const live = await loadPublicTerms();
  return live.fee && live.tuition && live.scholarshipPercent !== null
    ? { fee: live.fee, tuition: live.tuition, scholarshipPercent: live.scholarshipPercent }
    : FEE;
}

export async function loadReach(): Promise<Reach> {
  const live = await loadApplicantCountries();
  return live?.countries.length ? { totalCountries: live.totalCountries, countries: [...live.countries] } : REACH;
}
