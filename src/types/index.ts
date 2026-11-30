// src/types/index.ts (owner: Adrian)
// Shared data contracts imported across Library, Search, Playback, Playlists, and For you.

export type Song = {
  id: string; // media library or bundled track id
  uri: string; // file path or asset URI the player loads
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  artworkUri?: string;
};

export type Playlist = {
  id: string;
  name: string;
  songIds: string[];
  updatedAt: string; // ISO-8601 timestamp
};

export type RepeatMode = "off" | "all" | "one";

export type LibraryPermission = "undetermined" | "granted" | "denied";

export type PlayHistoryEntry = {
  songId: string;
  playedAt: string; // ISO-8601 timestamp
};

export type TrackCredit = {
  songId: string;
  licence: string; // example: 'CC0 1.0' or 'CC BY 4.0'
  source: string; // source URL
};
