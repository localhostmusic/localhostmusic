import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { AlbumCard } from "./AlbumCard";
import { SkeletonCards } from "../ui/Skeleton";
import { dlog } from "../ui/debugLog";
import { useWindowedGrid } from "../ui/useWindowedGrid";
import { AlphaRail } from "../ui/AlphaRail";
import { letterIndex } from "../ui/letters";
import { downloadedAlbums } from "../player/downloads";
import { DownloadedFilter, useDownloadFilter } from "../downloads/DownloadedFilter";
import { sortAlbums, type Sort } from "./albumSort";

const SORTS: [Sort, string][] = [["artist", "Artist"], ["title", "Title"], ["year", "Newest release"], ["added", "Recently added"]];
const SORT_KEY = "lhm-albums-sort";
const LOSSLESS_KEY = "lhm-albums-lossless";

function stored(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function store(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* private window */ }
}

export function AlbumsPage({ onOpenAlbum }: { onOpenAlbum: (id: number) => void }) {
  const [albums, setAlbums] = useState<any[]>([]);
  const [offline, setOffline] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [sort, setSort] = useState<Sort>(() => {
    const s = stored(SORT_KEY);
    return SORTS.some(([id]) => id === s) ? s as Sort : "artist";
  });
  const [losslessOnly, setLosslessOnly] = useState(() => stored(LOSSLESS_KEY) === "1");
  const { on: dlOnly, albumIds } = useDownloadFilter();

  // Offline: fall back to whatever you've downloaded so your library still works.
  useEffect(() => {
    const t = performance.now();
    api.getAlbums().then(a => { dlog(`albums list ${a.length} in ${Math.round(performance.now() - t)}ms`); setAlbums(a); }).catch(() => { setAlbums(downloadedAlbums()); setOffline(true); }).finally(() => setLoaded(true));
  }, []);

  // Offline, the list is already the downloaded set, so that filter is a no-op.
  const shown = useMemo(() => {
    let list = albums;
    if (dlOnly) list = list.filter(al => albumIds.has(al.id));
    if (losslessOnly && !offline) list = list.filter(al => al.lossless);
    return sortAlbums(list, sort);
  }, [albums, dlOnly, albumIds, losslessOnly, offline, sort]);

  const { gridRef, visible, style, viewH, scrollToIndex } = useWindowedGrid(shown);
  // Letters only mean something when the list is in name order.
  const letters = useMemo(
    () => sort === "artist" || sort === "title" ? letterIndex(shown, al => al[sort]) : null,
    [shown, sort],
  );

  const changeSort = (s: Sort) => { setSort(s); store(SORT_KEY, s); scrollToIndex(0); };
  const toggleLossless = () => { setLosslessOnly(v => { store(LOSSLESS_KEY, v ? "0" : "1"); return !v; }); scrollToIndex(0); };

  return (
    <div className="page">
      {/* Badge for the offline subset. */}
      {offline && (
        <header className="page-head">
          <span className="page-badge">Offline: showing downloaded albums</span>
        </header>
      )}
      {letters && <AlphaRail index={letters} height={viewH} onJump={scrollToIndex} />}
      <div className="lib-tools">
        <DownloadedFilter />
        {!offline && (
          <button className={`chip${losslessOnly ? " active" : ""}`} aria-pressed={losslessOnly} onClick={toggleLossless}>
            Lossless
          </button>
        )}
        <label className="lib-sort">
          <span>Sort</span>
          <select aria-label="Sort albums" value={sort} onChange={e => changeSort(e.target.value as Sort)}>
            {SORTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
      {shown.length > 0
        ? (
          <div className="album-grid" ref={gridRef} style={style}>
            {visible.map(al => <AlbumCard key={al.id} album={al} onOpen={onOpenAlbum} showArtist />)}
          </div>
        )
        : (
          <div className="album-grid">
            {!loaded && <SkeletonCards count={12} kind="album" />}
            {loaded && (
              <p className="muted">
                {dlOnly ? "No downloaded albums on this device yet. Open an album and hit Download to keep it here."
                  : offline ? "No downloaded albums on this device."
                  : losslessOnly ? "No lossless albums in your library."
                  : "No albums yet. Add music and rescan in Settings."}
              </p>
            )}
          </div>
        )}
    </div>
  );
}
