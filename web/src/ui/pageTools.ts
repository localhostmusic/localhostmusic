import { createContext } from "react";

// Where a page's own controls (filters, sort, letter jump) are shown: a slot in the
// shared header, next to the tabs. `active` is false for a kept-alive page that is
// not the one on screen, so only the visible page fills the slot. With no provider
// (tests, or a page used on its own) the controls render where they are written.
export const PageToolsContext = createContext<{ slot: HTMLElement | null; active: boolean } | null>(null);
