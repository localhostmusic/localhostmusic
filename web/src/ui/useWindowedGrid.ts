import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// Render only the rows of a card grid that are on or near the screen. Every card in a
// 100,000-album library would otherwise stay mounted once scrolled past. The grid keeps
// its CSS columns; the rows above and below the rendered ones are replaced by padding of
// the same height, so the scrollbar and every position in the list stay where they were.
//
// Rows are pinned to one height (the tallest card seen at the current width). Cards do
// not stretch to it, so a card's own height can be measured again after a resize.

const OVERSCAN = 1.5;   // screens rendered above and below the visible one
const FIRST = 30;       // cards rendered before the grid has been measured

type Win = { cols: number; rowH: number; gap: number; first: number; last: number; viewH: number };

function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}

export function useWindowedGrid<T>(items: T[]): {
  gridRef: (el: HTMLElement | null) => void;
  visible: T[];
  style: React.CSSProperties | undefined;
  /** Height of the visible scroll area, for things laid out beside the grid. */
  viewH: number;
  scrollToIndex: (i: number) => void;
} {
  const canMeasure = typeof ResizeObserver === "function";
  const count = items.length;
  const grid = useRef<HTMLElement | null>(null);
  const scroller = useRef<HTMLElement | null>(null);
  const [win, setWin] = useState<Win | null>(null);
  const winRef = useRef<Win | null>(null);
  const countRef = useRef(count);
  // Tallest card seen at `width`. Forgotten when the width changes.
  const tallest = useRef({ width: 0, h: 0 });

  const measure = useCallback((cards: boolean) => {
    const g = grid.current, sc = scroller.current;
    // A kept-alive page that is not showing has no layout to read.
    if (!g || !sc || g.offsetParent === null) return;
    const prev = winRef.current;
    let cols = prev?.cols ?? 0, gap = prev?.gap ?? 0;
    if (cards || !prev) {
      const cs = getComputedStyle(g);
      cols = cs.gridTemplateColumns.split(" ").filter(Boolean).length || 1;
      gap = parseFloat(cs.rowGap) || 0;
      if (tallest.current.width !== g.clientWidth) tallest.current = { width: g.clientWidth, h: 0 };
      let h = tallest.current.h;
      for (const c of g.children) h = Math.max(h, (c as HTMLElement).offsetHeight);
      tallest.current.h = h;
    }
    const rowH = tallest.current.h;
    if (rowH <= 0) return;
    const scs = getComputedStyle(sc);
    const viewH = sc.clientHeight - (parseFloat(scs.paddingTop) || 0) - (parseFloat(scs.paddingBottom) || 0);
    const pitch = rowH + gap;
    const rows = Math.ceil(countRef.current / cols);
    // Where the visible area starts, measured from the top of the grid.
    const top = sc.getBoundingClientRect().top - g.getBoundingClientRect().top;
    // Never an empty window: with no card rendered there is nothing to measure next time.
    const first = Math.max(0, Math.min(rows - 1, Math.floor((top - sc.clientHeight * OVERSCAN) / pitch)));
    const last = Math.max(first + 1, Math.min(rows, Math.ceil((top + sc.clientHeight * (1 + OVERSCAN)) / pitch)));
    if (prev && prev.cols === cols && prev.rowH === rowH && prev.gap === gap && prev.first === first && prev.last === last && prev.viewH === viewH) return;
    const next = { cols, rowH, gap, first, last, viewH };
    winRef.current = next;
    setWin(next);
  }, []);

  const observer = useRef<ResizeObserver | null>(null);
  const frame = useRef(0);
  const onScroll = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => { frame.current = 0; measure(false); });
  }, [measure]);

  const gridRef = useCallback((el: HTMLElement | null) => {
    observer.current?.disconnect();
    scroller.current?.removeEventListener("scroll", onScroll);
    grid.current = el;
    scroller.current = el ? scrollParent(el) : null;
    if (!el || !canMeasure) return;
    // Fires on a resize and when a hidden page is shown again.
    observer.current = new ResizeObserver(() => measure(true));
    observer.current.observe(el);
    if (scroller.current) {
      observer.current.observe(scroller.current);
      scroller.current.addEventListener("scroll", onScroll, { passive: true });
    }
  }, [canMeasure, measure, onScroll]);

  useEffect(() => () => {
    observer.current?.disconnect();
    scroller.current?.removeEventListener("scroll", onScroll);
    if (frame.current) cancelAnimationFrame(frame.current);
  }, [onScroll]);

  // After each render the cards on screen may be new ones: measure them before paint.
  useLayoutEffect(() => { countRef.current = count; if (canMeasure) measure(true); });

  const scrollToIndex = useCallback((i: number) => {
    const g = grid.current, sc = scroller.current, w = winRef.current;
    if (!g || !sc || !w) return;
    const top = g.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
    const row = Math.floor(i / w.cols);
    // The scroller's own top padding is covered (on a phone, by the header drawer).
    const cs = getComputedStyle(sc);
    const pad = parseFloat(cs.paddingTop) || 0;
    // The first row means the top of the page, with whatever sits above the grid.
    if (row === 0) { sc.scrollTop = 0; return; }
    const at = top + row * (w.rowH + w.gap) - 8;
    // Scrolling down closes that drawer, which then covers less by --drawer-shift.
    const shift = parseFloat(cs.getPropertyValue("--drawer-shift")) || 0;
    sc.scrollTop = at - pad > sc.scrollTop ? at - pad + shift : at - pad;
  }, []);

  if (!canMeasure) return { gridRef, visible: items, style: undefined, viewH: 0, scrollToIndex };
  if (!win || count === 0) return { gridRef, visible: items.slice(0, FIRST), style: undefined, viewH: win?.viewH ?? 0, scrollToIndex };

  const rows = Math.ceil(count / win.cols);
  const first = Math.max(0, Math.min(win.first, rows - 1)), last = Math.max(first + 1, Math.min(win.last, rows));
  const pitch = win.rowH + win.gap;
  return {
    gridRef,
    visible: items.slice(first * win.cols, last * win.cols),
    style: {
      gridAutoRows: win.rowH,
      alignItems: "start",
      paddingTop: first * pitch,
      paddingBottom: (rows - last) * pitch,
    },
    viewH: win.viewH,
    scrollToIndex,
  };
}
