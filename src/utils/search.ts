// src/utils/search.ts (David)
// Search and filter logic for the Search tab. Pure functions with no React, so they are easy
// to reason about and reuse. Matches a query against song titles, albums and artists.
import type { Song } from "@/types";

export type SearchFilter = "all" | "songs" | "albums" | "artists";

export type AlbumResult = {
  key: string; // album + artist, unique per album
  name: string;
  artist: string;
  artworkUri?: string;
  songs: Song[]; // every song on the album, in library order
};

export type ArtistResult = {
  key: string;
  name: string;
  songs: Song[]; // every song by the artist, in library order
};

export type SearchResults = {
  songs: Song[];
  albums: AlbumResult[];
  artists: ArtistResult[];
};

export const EMPTY_RESULTS: SearchResults = { songs: [], albums: [], artists: [] };

// Lowercase, trim, collapse spaces and strip accents, so "Beyoncé" matches "beyonce"
export function normalize(text: string): string {
  let out = text.toLowerCase();
  try {
    out = out.normalize("NFD").replace(/[̀-ͯ]/g, "");
  } catch {
    // normalize() unavailable on this engine: accents just won't be folded
  }
  return out.replace(/\s+/g, " ").trim();
}

// How well `text` matches `query` (both normalized). Higher is better; 0 means no match.
function scoreText(text: string, query: string): number {
  if (!query || !text) return 0;
  if (text === query) return 4; // exact
  if (text.startsWith(query)) return 3; // starts with
  if (text.includes(` ${query}`)) return 2; // a later word starts with it
  if (text.includes(query)) return 1; // anywhere
  return 0;
}

// Every word of the query appears somewhere, e.g. "adele hello" across artist and title
function allWordsIn(text: string, words: string[]): boolean {
  return words.every((w) => text.includes(w));
}

type Scored<T> = { item: T; score: number; label: string };

function byScoreThenName<T>(a: Scored<T>, b: Scored<T>): number {
  return b.score - a.score || a.label.localeCompare(b.label);
}

/**
 * Search the library. Returns only the sections the filter asks for; the others are empty.
 * An empty query returns empty results.
 */
export function searchLibrary(
  songs: Song[],
  rawQuery: string,
  filter: SearchFilter = "all",
): SearchResults {
  const query = normalize(rawQuery);
  if (!query) return EMPTY_RESULTS;
  const words = query.split(" ");

  const results: SearchResults = { songs: [], albums: [], artists: [] };

  if (filter === "all" || filter === "songs") {
    const scored: Scored<Song>[] = [];
    for (const song of songs) {
      const title = normalize(song.title);
      const artist = normalize(song.artist);
      const album = normalize(song.album);
      // Title matches rank above artist/album matches
      let score = Math.max(
        scoreText(title, query) * 3,
        scoreText(artist, query) * 2,
        scoreText(album, query) * 2,
      );
      if (score === 0 && words.length > 1 && allWordsIn(`${title} ${artist} ${album}`, words)) {
        score = 1;
      }
      if (score > 0) scored.push({ item: song, score, label: song.title });
    }
    results.songs = scored.sort(byScoreThenName).map((s) => s.item);
  }

  if (filter === "all" || filter === "albums") {
    const albums = new Map<string, AlbumResult>();
    for (const song of songs) {
      const key = `${song.album}\u0000${song.artist}`;
      const existing = albums.get(key);
      if (existing) {
        existing.songs.push(song);
        existing.artworkUri ??= song.artworkUri;
      } else {
        albums.set(key, {
          key,
          name: song.album,
          artist: song.artist,
          artworkUri: song.artworkUri,
          songs: [song],
        });
      }
    }
    const scored: Scored<AlbumResult>[] = [];
    for (const album of albums.values()) {
      const name = normalize(album.name);
      const artist = normalize(album.artist);
      let score = Math.max(scoreText(name, query) * 2, scoreText(artist, query));
      if (score === 0 && words.length > 1 && allWordsIn(`${name} ${artist}`, words)) {
        score = 1;
      }
      if (score > 0) scored.push({ item: album, score, label: album.name });
    }
    results.albums = scored.sort(byScoreThenName).map((s) => s.item);
  }

  if (filter === "all" || filter === "artists") {
    const artists = new Map<string, ArtistResult>();
    for (const song of songs) {
      const existing = artists.get(song.artist);
      if (existing) existing.songs.push(song);
      else artists.set(song.artist, { key: song.artist, name: song.artist, songs: [song] });
    }
    const scored: Scored<ArtistResult>[] = [];
    for (const artist of artists.values()) {
      const score = scoreText(normalize(artist.name), query);
      if (score > 0) scored.push({ item: artist, score, label: artist.name });
    }
    results.artists = scored.sort(byScoreThenName).map((s) => s.item);
  }

  return results;
}

export function countResults(results: SearchResults): number {
  return results.songs.length + results.albums.length + results.artists.length;
}
