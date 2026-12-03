// src/services/jamendo.ts (owner: Ebube)
// Fetches streamable, Creative Commons licensed tracks from the Jamendo API.
//
// Read-only track listing needs only a client_id, so nothing secret ships in the app.
// Register an application at https://devportal.jamendo.com to get one, then put it in
// .env as EXPO_PUBLIC_JAMENDO_CLIENT_ID.
//
// Jamendo's terms require the app to credit the artist, credit Jamendo, and link back to
// each track's page on jamendo.com. `shareurl` is stored on TrackCredit.source for that.
// They also forbid designing the app for offline access, so tracks are streamed, never
// downloaded; the in-memory cache below only avoids refetching within a single session.

import type { Song, TrackCredit } from "@/types";

const API_BASE = "https://api.jamendo.com/v3.0";

// EXPO_PUBLIC_ vars are inlined at build time, so this is read once at module load.
const CLIENT_ID = process.env.EXPO_PUBLIC_JAMENDO_CLIENT_ID ?? "";

// How many tracks make up the in-app catalogue. Jamendo allows up to 200 per request.
const CATALOG_LIMIT = 60;

// Give up rather than leaving the Library spinner running on a bad connection.
const REQUEST_TIMEOUT_MS = 15_000;

/** What the catalogue loader hands back: songs plus the credits that licence them. */
export type JamendoCatalog = {
  songs: Song[];
  credits: TrackCredit[];
};

/** Only the fields this app reads. Jamendo returns many more. */
type JamendoTrack = {
  id: string;
  name: string;
  duration: number; // seconds
  artist_name: string;
  album_name: string;
  album_image: string;
  image: string;
  audio: string; // HTTPS stream URL
  license_ccurl: string;
  shareurl: string;
};

type JamendoResponse = {
  headers: {
    status: string; // "success" | "failed"
    code: number;
    error_message: string;
    results_count: number;
  };
  results: JamendoTrack[];
};

/** Thrown for every failure, with a message that is safe to show a user. */
export class JamendoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "JamendoError";
  }
}

/** True when a client_id is configured, so callers can show a clearer message. */
export function isJamendoConfigured(): boolean {
  return CLIENT_ID.length > 0;
}

/**
 * Turns a Creative Commons deed URL into a readable licence name.
 * "http://creativecommons.org/licenses/by-nc-nd/3.0/" -> "CC BY-NC-ND 3.0"
 * Falls back to the raw URL so a credit is never blank.
 */
export function licenceNameFromUrl(url: string): string {
  const match = /creativecommons\.org\/licenses\/([a-z-]+)\/([0-9.]+)/i.exec(url);
  if (!match) {
    return url.length > 0 ? url : "Licence not stated";
  }
  const [, parts, version] = match;
  return `CC ${parts.toUpperCase()} ${version}`;
}

/** Maps one Jamendo track onto the app's Song contract. */
function toSong(track: JamendoTrack): Song {
  return {
    id: track.id,
    uri: track.audio,
    title: track.name,
    artist: track.artist_name,
    // Jamendo leaves album fields empty for singles.
    album: track.album_name || "Single",
    durationMs: Math.round(track.duration * 1000),
    artworkUri: track.album_image || track.image || undefined,
  };
}

/** Maps one Jamendo track onto the credit that satisfies course rule 3. */
function toCredit(track: JamendoTrack): TrackCredit {
  return {
    songId: track.id,
    licence: licenceNameFromUrl(track.license_ccurl),
    // The backlink to the track's Jamendo page, which their terms require.
    source: track.shareurl,
  };
}

/** fetch with a timeout, so a stalled request cannot hang the Library forever. */
async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetches the catalogue from Jamendo.
 * @param search optional free-text query; omitted loads the most popular tracks.
 * @throws JamendoError with a message safe to show the user.
 */
export async function fetchCatalog(search?: string): Promise<JamendoCatalog> {
  if (!isJamendoConfigured()) {
    throw new JamendoError(
      "Music is unavailable: no Jamendo client ID is set on this build.",
    );
  }

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    format: "json",
    limit: String(CATALOG_LIMIT),
    // mp31 is 96 kbps, the lightest option and kindest to phone data.
    audioformat: "mp31",
    imagesize: "300",
    // Skip anything we could not play anyway.
    audiodownload_allowed: "false",
    order: "popularity_total",
  });
  if (search && search.trim().length > 0) {
    params.set("search", search.trim());
  }

  let response: Response;
  try {
    response = await fetchWithTimeout(`${API_BASE}/tracks/?${params.toString()}`);
  } catch {
    // Covers both the abort above and a genuine network failure.
    throw new JamendoError("Can't reach the music service. Check your connection.");
  }

  if (!response.ok) {
    throw new JamendoError(`The music service returned an error (${response.status}).`);
  }

  let payload: JamendoResponse;
  try {
    payload = (await response.json()) as JamendoResponse;
  } catch {
    throw new JamendoError("The music service sent something unreadable.");
  }

  // Jamendo answers 200 OK even when the request failed, so check the body.
  if (payload.headers?.status !== "success") {
    const reason = payload.headers?.error_message || "unknown error";
    throw new JamendoError(`The music service refused the request: ${reason}`);
  }

  const results = Array.isArray(payload.results) ? payload.results : [];
  // A track with no audio URL would fail silently in the player, so drop it here.
  const playable = results.filter((track) => Boolean(track?.audio) && Boolean(track?.id));

  return {
    songs: playable.map(toSong),
    credits: playable.map(toCredit),
  };
}

// One catalogue per app session. Jamendo allows caching only as far as the app needs to
// run, and this holds nothing on disk.
let cached: JamendoCatalog | null = null;

/** Session-cached catalogue load. Pass force to refetch (pull to refresh). */
export async function loadCatalog(force = false): Promise<JamendoCatalog> {
  if (!force && cached) {
    return cached;
  }
  const fresh = await fetchCatalog();
  cached = fresh;
  return fresh;
}
