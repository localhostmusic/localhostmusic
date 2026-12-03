import { useMemo, useRef, useState } from "react";
import { LETTERS } from "./letters";

/**
 * A to Z strip down the right edge of a long list. Tap a letter, or drag along the
 * strip, to jump there. A letter with nothing under it jumps to the next one that has.
 */
export function AlphaRail({ index, height, onJump }: {
  index: Map<string, number>;
  height: number;
  onJump: (itemIndex: number) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<string | null>(null);
  const last = useRef<string | null>(null);

  // Each letter's target: its own first item, or the next letter's.
  const target = useMemo(() => {
    const out = new Map<string, number>();
    let next: number | undefined;
    for (let i = LETTERS.length - 1; i >= 0; i--) {
      const own = index.get(LETTERS[i]);
      if (own !== undefined) next = own;
      if (next !== undefined) out.set(LETTERS[i], next);
    }
    return out;
  }, [index]);

  const at = (clientY: number) => {
    const r = el.current?.getBoundingClientRect();
    if (!r || r.height === 0) return;
    const i = Math.max(0, Math.min(LETTERS.length - 1, Math.floor(((clientY - r.top) / r.height) * LETTERS.length)));
    const letter = LETTERS[i];
    if (letter === last.current) return;
    last.current = letter;
    setHeld(letter);
    const to = target.get(letter);
    if (to !== undefined) onJump(to);
  };
  const end = () => { last.current = null; setHeld(null); };
  // A drag on the strip is not a swipe between tabs.
  const stop = (e: React.TouchEvent) => e.stopPropagation();

  if (index.size < 2 || height < 200) return null;
  return (
    <div className="az-anchor">
      <div
        ref={el} className="az-rail" style={{ height: Math.min(height - 56, 560) }}
        role="navigation" aria-label="Jump to a letter"
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); at(e.clientY); }}
        onPointerMove={e => { if (e.buttons || e.pointerType === "touch") { if (last.current !== null) at(e.clientY); } }}
        onPointerUp={end} onPointerCancel={end}
        onTouchStart={stop} onTouchMove={stop} onTouchEnd={stop}
      >
        {LETTERS.map(l => (
          <span key={l} className={`az-letter${index.has(l) ? "" : " none"}${held === l ? " held" : ""}`}>{l}</span>
        ))}
        {held && <span className="az-bubble" aria-hidden>{held}</span>}
      </div>
    </div>
  );
}
