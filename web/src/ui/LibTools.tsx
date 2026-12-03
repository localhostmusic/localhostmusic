import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LETTERS } from "./letters";
import { PageToolsContext } from "./pageTools";

export type LibFilter = { label: string; on: boolean; toggle: () => void };

/**
 * A library page's controls, kept to two buttons so the header stays quiet: A-Z opens
 * the alphabet to jump to a letter (when the list is in name order), and the other
 * opens one menu with the sort and the filters. They are shown in the shared header,
 * which does not scroll, so they are in reach at any depth.
 */
export function LibTools<S extends string>({ letters, onJump, sort, filters = [] }: {
  /** Index of the first item under each letter. Omit when the list is not in name order. */
  letters?: Map<string, number> | null;
  onJump?: (itemIndex: number) => void;
  sort?: { value: S; options: [S, string][]; onChange: (value: S) => void };
  filters?: LibFilter[];
}) {
  const place = useContext(PageToolsContext);
  const [open, setOpen] = useState<"letters" | "menu" | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const canJump = !!letters && letters.size > 1 && !!onJump;

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", esc); };
  }, [open]);

  // A letter with nothing under it is shown but cannot be picked.
  const cells = useMemo(() => LETTERS.map(l => ({ l, at: letters?.get(l) })), [letters]);
  const sortLabel = sort?.options.find(([id]) => id === sort.value)?.[1];
  const filtering = filters.some(f => f.on);
  const toggle = (which: "letters" | "menu") => setOpen(o => o === which ? null : which);

  if (place && (!place.active || !place.slot)) return null;
  const tools = (
    <div className="lib-tools" ref={root}>
      {canJump && (
        <button className={`lib-tool${open === "letters" ? " active" : ""}`} aria-expanded={open === "letters"} aria-haspopup="true" onClick={() => toggle("letters")}>
          A-Z
        </button>
      )}
      {(sort || filters.length > 0) && (
        <button className={`lib-tool lib-menu-btn${open === "menu" ? " active" : ""}`} aria-expanded={open === "menu"} aria-haspopup="true"
          aria-label={`${sort ? `Sort: ${sortLabel}` : "Filter"}${filtering ? ", filtered" : ""}`} onClick={() => toggle("menu")}>
          {sortLabel ?? "Filter"}
          {/* A filter is on: say so on the closed button. */}
          {filtering && <span className="lib-dot" aria-hidden />}
        </button>
      )}
      {open === "letters" && canJump && (
        <div className="lib-pop lib-letters" role="group" aria-label="Jump to a letter">
          {cells.map(({ l, at }) => (
            <button key={l} disabled={at === undefined} onClick={() => { setOpen(null); onJump!(at!); }}>{l}</button>
          ))}
        </div>
      )}
      {open === "menu" && (
        <div className="lib-pop lib-menu" role="menu">
          {sort && <div className="lib-menu-head">Sort by</div>}
          {sort?.options.map(([id, label]) => (
            <button key={id} role="menuitemradio" aria-checked={id === sort.value} className={id === sort.value ? "on" : ""}
              onClick={() => { setOpen(null); sort.onChange(id); }}>{label}</button>
          ))}
          {filters.length > 0 && <div className="lib-menu-head">Show only</div>}
          {filters.map(f => (
            <button key={f.label} role="menuitemcheckbox" aria-checked={f.on} className={f.on ? "on" : ""} onClick={f.toggle}>{f.label}</button>
          ))}
        </div>
      )}
    </div>
  );
  return place?.slot ? createPortal(tools, place.slot) : tools;
}
