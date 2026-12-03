export type Sort = "artist" | "title" | "year" | "added";

// Names compare the way a person files them: case and accents ignored, "Vol. 2" before "Vol. 10".
const collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });
const text = (a: unknown, b: unknown) => collator.compare(String(a ?? ""), String(b ?? ""));

type Album = { title?: string; artist?: string | null; year?: number | null; added?: number | null };

/** A sorted copy. Every order falls back to artist, year, title, so ties are stable. */
export function sortAlbums<T extends Album>(albums: T[], sort: Sort): T[] {
  const byArtist = (a: T, b: T) => text(a.artist, b.artist) || (a.year ?? 0) - (b.year ?? 0) || text(a.title, b.title);
  const by: Record<Sort, (a: T, b: T) => number> = {
    artist: byArtist,
    title: (a, b) => text(a.title, b.title) || byArtist(a, b),
    year: (a, b) => (b.year ?? 0) - (a.year ?? 0) || byArtist(a, b),
    added: (a, b) => (b.added ?? 0) - (a.added ?? 0) || byArtist(a, b),
  };
  return [...albums].sort(by[sort]);
}
