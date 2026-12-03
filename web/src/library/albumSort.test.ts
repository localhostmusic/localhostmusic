import { describe, expect, it } from "vitest";
import { sortAlbums } from "./albumSort";
import { letterIndex, letterOf } from "../ui/letters";

const albums = [
  { id: 1, title: "Zebra", artist: "beta", year: 2001, added: 30 },
  { id: 2, title: "apple", artist: "Alpha", year: 2010, added: 10 },
  { id: 3, title: "Mango", artist: "Alpha", year: 1999, added: 20 },
  { id: 4, title: "Élan", artist: "Ábaco", year: null, added: null },
];
const ids = (list: { id: number }[]) => list.map(a => a.id);

describe("sortAlbums", () => {
  it("orders by artist ignoring case and accents, then year", () => {
    expect(ids(sortAlbums(albums, "artist"))).toEqual([4, 3, 2, 1]);
  });
  it("orders by title", () => {
    expect(ids(sortAlbums(albums, "title"))).toEqual([2, 4, 3, 1]);
  });
  it("puts the newest release first and albums with no year last", () => {
    expect(ids(sortAlbums(albums, "year"))).toEqual([2, 1, 3, 4]);
  });
  it("puts the most recently added first", () => {
    expect(ids(sortAlbums(albums, "added"))).toEqual([1, 3, 2, 4]);
  });
  it("leaves the list it was given alone", () => {
    sortAlbums(albums, "title");
    expect(ids(albums)).toEqual([1, 2, 3, 4]);
  });
});

describe("letters", () => {
  it("files accented names under their plain letter and the rest under #", () => {
    expect(letterOf("Ólafur")).toBe("O");
    expect(letterOf("2Pac")).toBe("#");
    expect(letterOf("坂本")).toBe("#");
    expect(letterOf(null)).toBe("#");
  });
  it("finds the first item of each letter", () => {
    const at = letterIndex(sortAlbums(albums, "artist"), a => a.artist);
    expect([...at]).toEqual([["A", 0], ["B", 3]]);
  });
});
