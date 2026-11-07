// Pure, browser-safe helpers for track data. No server-only imports, so client components can use them.

export type Track = {
  readonly name: string;
  readonly slug: string;
  readonly category: string | null;
  readonly blurb: string | null;
  /** Validated 6-digit hex without "#", or null. */
  readonly color: string | null;
  readonly sortOrder: number;
};

export function categoriesOf(tracks: readonly Track[]): string[] {
  const seen = new Set<string>();
  for (const track of tracks) if (track.category) seen.add(track.category);
  return [...seen];
}

export function filterTracks(tracks: readonly Track[], category: string | null): readonly Track[] {
  return category === null ? tracks : tracks.filter((t) => t.category === category);
}

export function trackAccent(color: string | null): string {
  return color ? `#${color}` : "var(--color-primary)";
}

/** "Adebayo O." -> "AO". Used for avatars so no third-party photos are needed. */
export function initialsOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((part) => part.replace(/[^\p{L}]/gu, "").charAt(0))
    .filter(Boolean)
    .slice(0, 2)
    .join("");
  return letters.toUpperCase() || "?";
}
