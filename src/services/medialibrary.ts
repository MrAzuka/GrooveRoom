// src/services/medialibrary.ts (owner: Adrian; Jamendo wiring by Ebube)
// The app's song catalogue.
//
// The team's Nov 26 decision was bundled MP3s in assets/music/. That was replaced by
// streaming from Jamendo: Song.uri is already a string, so a stream URL drops straight in
// with no change to the Song contract or to services/audio.ts, and every track arrives
// with a real Creative Commons licence (course rule 3) instead of a placeholder.
//
// iOS still cannot read the phone's own music library, which was the original reason for
// not using device files, so that part of the decision is unchanged.

import {
  isJamendoConfigured,
  loadCatalog,
  type JamendoCatalog,
} from "@/services/jamendo";
import type { Song, TrackCredit } from "@/types";

/**
 * Fallback used only when a component reads useLibrary() outside <LibraryProvider>.
 * Deliberately empty: showing songs that cannot play is worse than showing none.
 */
export const SAMPLE_SONGS: Song[] = [];

/** Re-exported so screens can check before showing a "no music configured" message. */
export { isJamendoConfigured };

/**
 * Loads the catalogue. Throws on failure so LibraryContext can show its error state.
 */
export async function loadCatalogSongs(): Promise<Song[]> {
  const catalog = await loadCatalog();
  return catalog.songs;
}

/**
 * Licences and backlinks for every track currently loaded.
 * Jamendo's terms require the app to credit the artist and link back to each track's
 * page, so a credits screen reads this.
 */
export async function loadTrackCredits(): Promise<TrackCredit[]> {
  const catalog = await loadCatalog();
  return catalog.credits;
}

/** Both halves in one call, for a screen that needs songs and credits together. */
export async function loadCatalogWithCredits(): Promise<JamendoCatalog> {
  return loadCatalog();
}
