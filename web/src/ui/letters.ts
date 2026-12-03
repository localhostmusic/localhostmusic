export const LETTERS = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** The letter a name files under: A to Z without accents, "#" for everything else. */
export function letterOf(name: unknown): string {
  const c = String(name ?? "").trim().normalize("NFD").replace(/[̀-ͯ]/g, "").charAt(0).toUpperCase();
  return c >= "A" && c <= "Z" ? c : "#";
}

/** Index of the first item under each letter, for a list already in name order. */
export function letterIndex<T>(items: T[], name: (item: T) => unknown): Map<string, number> {
  const at = new Map<string, number>();
  items.forEach((it, i) => { const l = letterOf(name(it)); if (!at.has(l)) at.set(l, i); });
  return at;
}
