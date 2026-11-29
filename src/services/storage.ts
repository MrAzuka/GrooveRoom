// src/services/storage.ts (owner: Adrian)
// Persists playlists and play history on the device via AsyncStorage.

import AsyncStorage from "@react-native-async-storage/async-storage";

import type { PlayHistoryEntry, Playlist } from "@/types";

const PLAYLISTS_KEY = "@grooveroom/playlists";
const PLAY_HISTORY_KEY = "@grooveroom/play-history";
const MAX_HISTORY_ENTRIES = 200;

function isPlaylist(value: unknown): value is Playlist {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    Array.isArray(item.songIds) &&
    item.songIds.every((id) => typeof id === "string") &&
    typeof item.updatedAt === "string"
  );
}

function isPlayHistoryEntry(value: unknown): value is PlayHistoryEntry {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.songId === "string" && typeof item.playedAt === "string";
}

export async function loadPlaylists(): Promise<Playlist[]> {
  try {
    const raw = await AsyncStorage.getItem(PLAYLISTS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isPlaylist);
  } catch {
    return [];
  }
}

export async function savePlaylists(playlists: Playlist[]): Promise<void> {
  await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
}

export async function loadPlayHistory(): Promise<PlayHistoryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(PLAY_HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isPlayHistoryEntry);
  } catch {
    return [];
  }
}

export async function savePlayHistory(
  history: PlayHistoryEntry[],
): Promise<void> {
  const trimmed = history.slice(0, MAX_HISTORY_ENTRIES);
  await AsyncStorage.setItem(PLAY_HISTORY_KEY, JSON.stringify(trimmed));
}

export async function appendPlayHistory(
  songId: string,
): Promise<PlayHistoryEntry[]> {
  const existing = await loadPlayHistory();
  const entry: PlayHistoryEntry = {
    songId,
    playedAt: new Date().toISOString(),
  };
  const updated = [entry, ...existing].slice(0, MAX_HISTORY_ENTRIES);
  await savePlayHistory(updated);
  return updated;
}
