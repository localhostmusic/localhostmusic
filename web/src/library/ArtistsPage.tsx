import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { ArtistAvatar } from "./ArtistAvatar";
import { MarqueeText } from "../ui/MarqueeText";
import { SkeletonCards } from "../ui/Skeleton";
import { useWindowedGrid } from "../ui/useWindowedGrid";
import { LibTools } from "../ui/LibTools";
import { letterIndex } from "../ui/letters";
import { useDownloadFilter } from "../downloads/DownloadedFilter";
import { setDownloadedOnly } from "../player/downloads";

const collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

export function ArtistsPage({ onOpenArtist }: { onOpenArtist: (id: number, name: string) => void }) {
  const [artists, setArtists] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const { on: dlOnly, artistNames } = useDownloadFilter();

  useEffect(() => { api.getArtists().then(setArtists).finally(() => setLoaded(true)); }, []);

  // Sorted here, not by the server: its order puts lowercase and accented names last.
  const shown = useMemo(() => {
    const list = dlOnly ? artists.filter(a => artistNames.has(String(a.name).trim().toLowerCase())) : artists;
    return [...list].sort((a, b) => collator.compare(String(a.name ?? ""), String(b.name ?? "")));
  }, [artists, dlOnly, artistNames]);

  const { gridRef, visible, style, scrollToIndex } = useWindowedGrid(shown);
  const letters = useMemo(() => letterIndex(shown, a => a.name), [shown]);

  return (
    <div className="page">
      <LibTools letters={letters} onJump={scrollToIndex}
        filters={[{ label: "Downloaded", on: dlOnly, toggle: () => setDownloadedOnly(!dlOnly) }]} />

      {shown.length > 0
        ? (
          <div className="artist-grid" ref={gridRef} style={style}>
            {visible.map(a => (
              <button key={a.id} className="artist-card" onClick={() => onOpenArtist(a.id, a.name)}>
                <ArtistAvatar id={a.id} name={a.name} />
                <MarqueeText className="artist-name" text={a.name} />
              </button>
            ))}
          </div>
        )
        : (
          <div className="artist-grid">
            {!loaded && <SkeletonCards count={12} kind="artist" />}
            {loaded && (
              <p className="muted">
                {dlOnly ? "Nothing downloaded on this device yet. Open an album and hit Download to keep it here."
                  : "No music found yet. Add files to your music folder and rescan in Settings."}
              </p>
            )}
          </div>
        )}
    </div>
  );
}
