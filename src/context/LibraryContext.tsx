// src/context/LibraryContext.tsx (owner: Adrian)
// Single source of truth for songs, playlists, and play history. Screens read it with useLibrary().

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { loadBundledSongs, SAMPLE_SONGS } from "@/services/medialibrary";
import {
  appendPlayHistory,
  loadPlayHistory,
  loadPlaylists,
  savePlaylists,
} from "@/services/storage";
import type {
  LibraryPermission,
  PlayHistoryEntry,
  Playlist,
  Song,
} from "@/types";

export type PlaylistMutationResult = {
  playlist: Playlist | null;
  error: string | null;
};

// Shared contract code
export type LibraryContextValue = {
  permission: LibraryPermission;
  requestPermission: () => Promise<void>;
  loading: boolean;
  error: string | null;
  songs: Song[];
  playlists: Playlist[];
  playHistory: PlayHistoryEntry[];
  refresh: () => Promise<void>;
  createPlaylist: (name: string) => Promise<PlaylistMutationResult>;
  renamePlaylist: (id: string, name: string) => Promise<PlaylistMutationResult>;
  deletePlaylist: (id: string) => Promise<void>;
  addSongs: (playlistId: string, songIds: string[]) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, songId: string) => Promise<void>;
  logPlay: (songId: string) => Promise<void>;
};

const NOT_MOUNTED_ERROR = "LibraryProvider is not mounted yet.";

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function makePlaylistId(): string {
  return `pl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Fallback value with sample songs so Search can still read songs
const fallbackLibrary: LibraryContextValue = {
  permission: "granted",
  requestPermission: async () => {},
  loading: false,
  error: null,
  songs: SAMPLE_SONGS,
  playlists: [],
  playHistory: [],
  refresh: async () => {},
  createPlaylist: async () => ({ playlist: null, error: NOT_MOUNTED_ERROR }),
  renamePlaylist: async () => ({ playlist: null, error: NOT_MOUNTED_ERROR }),
  deletePlaylist: async () => {},
  addSongs: async () => {},
  removeSongFromPlaylist: async () => {},
  logPlay: async () => {},
};

const LibraryContext = createContext<LibraryContextValue>(fallbackLibrary);

export function LibraryProvider({ children }: { children: ReactNode }) {
  // Bundled tracks do not require a system storage prompt, so access starts granted.
  // Keeping permission state in the contract lets mediaLibrary.ts switch to phone files later.
  const [permission, setPermission] = useState<LibraryPermission>("granted");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [playHistory, setPlayHistory] = useState<PlayHistoryEntry[]>([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [loadedSongs, loadedPlaylists, loadedHistory] = await Promise.all([
        loadBundledSongs(),
        loadPlaylists(),
        loadPlayHistory(),
      ]);
      setSongs(loadedSongs);
      setPlaylists(loadedPlaylists);
      setPlayHistory(loadedHistory);
    } catch {
      setError("Could not load your music library. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const requestPermission = useCallback(async () => {
    setPermission("granted");
    await loadAll();
  }, [loadAll]);

  const persistPlaylists = useCallback(async (next: Playlist[]) => {
    setPlaylists(next);
    await savePlaylists(next);
    // TODO(Adrian): call Ebube's backupPlaylists(next, songs) once src/services/playlistBackup.ts is merged
  }, []);

  const createPlaylist = useCallback(
    async (rawName: string): Promise<PlaylistMutationResult> => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        return { playlist: null, error: "Enter a playlist name." };
      }

      const duplicate = playlists.some(
        (p) => normalizeName(p.name) === normalizeName(trimmed),
      );
      if (duplicate) {
        return {
          playlist: null,
          error: `You already have a playlist called ${trimmed}.`,
        };
      }

      const created: Playlist = {
        id: makePlaylistId(),
        name: trimmed,
        songIds: [],
        updatedAt: new Date().toISOString(),
      };
      await persistPlaylists([...playlists, created]);
      return { playlist: created, error: null };
    },
    [playlists, persistPlaylists],
  );

  const renamePlaylist = useCallback(
    async (id: string, rawName: string): Promise<PlaylistMutationResult> => {
      const trimmed = rawName.trim();
      if (!trimmed) {
        return { playlist: null, error: "Enter a playlist name." };
      }

      const duplicate = playlists.some(
        (p) => p.id !== id && normalizeName(p.name) === normalizeName(trimmed),
      );
      if (duplicate) {
        return {
          playlist: null,
          error: `You already have a playlist called ${trimmed}.`,
        };
      }

      let updatedItem: Playlist | null = null;
      const next = playlists.map((p) => {
        if (p.id !== id) return p;
        updatedItem = {
          ...p,
          name: trimmed,
          updatedAt: new Date().toISOString(),
        };
        return updatedItem;
      });

      if (!updatedItem) {
        return { playlist: null, error: "Playlist not found." };
      }

      await persistPlaylists(next);
      return { playlist: updatedItem, error: null };
    },
    [playlists, persistPlaylists],
  );

  const deletePlaylist = useCallback(
    async (id: string) => {
      const next = playlists.filter((p) => p.id !== id);
      await persistPlaylists(next);
    },
    [playlists, persistPlaylists],
  );

  const addSongs = useCallback(
    async (playlistId: string, songIds: string[]) => {
      if (songIds.length === 0) return;
      const next = playlists.map((p) => {
        if (p.id !== playlistId) return p;
        const merged = Array.from(new Set([...p.songIds, ...songIds]));
        return { ...p, songIds: merged, updatedAt: new Date().toISOString() };
      });
      await persistPlaylists(next);
    },
    [playlists, persistPlaylists],
  );

  const removeSongFromPlaylist = useCallback(
    async (playlistId: string, songId: string) => {
      const next = playlists.map((p) => {
        if (p.id !== playlistId) return p;
        return {
          ...p,
          songIds: p.songIds.filter((id) => id !== songId),
          updatedAt: new Date().toISOString(),
        };
      });
      await persistPlaylists(next);
    },
    [playlists, persistPlaylists],
  );

  const logPlay = useCallback(async (songId: string) => {
    const updated = await appendPlayHistory(songId);
    setPlayHistory(updated);
  }, []);

  const value: LibraryContextValue = {
    permission,
    requestPermission,
    loading,
    error,
    songs,
    playlists,
    playHistory,
    refresh: loadAll,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addSongs,
    removeSongFromPlaylist,
    logPlay,
  };

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}

export const useLibrary = () => useContext(LibraryContext);
