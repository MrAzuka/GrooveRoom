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

import { JamendoError } from "@/services/jamendo";
import { loadCatalogSongs, SAMPLE_SONGS } from "@/services/medialibrary";
import {
  appendPlayHistory,
  loadFavouriteIds,
  loadPlayHistory,
  loadPlaylists,
  saveFavouriteIds,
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

export const FAVOURITES_PLAYLIST_ID = "favourites";
export const FAVOURITES_PLAYLIST_NAME = "Favourites";

// Shared contract code
export type LibraryContextValue = {
  permission: LibraryPermission;
  requestPermission: () => Promise<void>;
  loading: boolean;
  error: string | null;
  songs: Song[];
  playlists: Playlist[];
  favouriteSongIds: string[];
  playHistory: PlayHistoryEntry[];
  refresh: () => Promise<void>;
  refreshFavourites: () => Promise<void>;
  toggleFavourite: (songId: string) => Promise<void>;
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
  favouriteSongIds: [],
  playHistory: [],
  refresh: async () => {},
  refreshFavourites: async () => {},
  toggleFavourite: async () => {},
  createPlaylist: async () => ({ playlist: null, error: NOT_MOUNTED_ERROR }),
  renamePlaylist: async () => ({ playlist: null, error: NOT_MOUNTED_ERROR }),
  deletePlaylist: async () => {},
  addSongs: async () => {},
  removeSongFromPlaylist: async () => {},
  logPlay: async () => {},
};

const LibraryContext = createContext<LibraryContextValue>(fallbackLibrary);

/** Everything the library screen needs, fetched together. */
type LibraryData = {
  songs: Song[];
  playlists: Playlist[];
  favouriteSongIds: string[];
  history: PlayHistoryEntry[];
};

/**
 * Fetches the catalogue, playlists, favourites and play history.
 * Pure on purpose: it touches no React state, so the caller decides whether to apply the
 * result. That is what lets the mount effect below keep its setState calls in callbacks.
 */
async function fetchLibrary(): Promise<LibraryData> {
  const [songs, playlists, favouriteSongIds, history] = await Promise.all([
    loadCatalogSongs(),
    loadPlaylists(),
    loadFavouriteIds(),
    loadPlayHistory(),
  ]);
  return { songs, playlists, favouriteSongIds, history };
}

/** JamendoError messages are written to be safe to show; anything else stays generic. */
function libraryErrorMessage(err: unknown): string {
  return err instanceof JamendoError
    ? err.message
    : "Could not load your music library. Try again.";
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  // Bundled tracks do not require a system storage prompt, so access starts granted.
  // Keeping permission state in the contract lets mediaLibrary.ts switch to phone files later.
  const [permission, setPermission] = useState<LibraryPermission>("granted");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [favouriteSongIds, setFavouriteSongIds] = useState<string[]>([]);
  const [playHistory, setPlayHistory] = useState<PlayHistoryEntry[]>([]);

  // Puts a finished load into state. Both the first load and refresh() go through here,
  // so they cannot drift apart.
  const apply = useCallback((data: LibraryData) => {
    setSongs(data.songs);
    setPlaylists(data.playlists);
    setFavouriteSongIds(data.favouriteSongIds);
    setPlayHistory(data.history);
    setError(null);
  }, []);

  // First load.
  //
  // The state updates sit inside the promise callbacks rather than the effect body.
  // Calling a function that sets state directly in an effect makes React render again
  // immediately (react-hooks/set-state-in-effect). `loading` already starts true, so
  // nothing needs setting up front.
  //
  // `alive` stops a slow request from writing state after the provider has unmounted.
  useEffect(() => {
    let alive = true;
    fetchLibrary()
      .then((data) => {
        if (alive) apply(data);
      })
      .catch((err: unknown) => {
        if (alive) setError(libraryErrorMessage(err));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [apply]);

  // Reload on demand: the Try again button, or a pull to refresh. This runs from an
  // event handler rather than an effect, so showing the spinner straight away is fine.
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      apply(await fetchLibrary());
    } catch (err) {
      setError(libraryErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [apply]);

  const requestPermission = useCallback(async () => {
    setPermission("granted");
    await refresh();
  }, [refresh]);

  const refreshFavourites = useCallback(async () => {
    const ids = await loadFavouriteIds();
    setFavouriteSongIds(ids);
  }, []);

  // Reads the latest stored IDs before toggling so changes made on Now playing are never overwritten.
  const toggleFavourite = useCallback(async (songId: string) => {
    const current = await loadFavouriteIds();
    const next = current.includes(songId)
      ? current.filter((id) => id !== songId)
      : [...current, songId];
    setFavouriteSongIds(next);
    await saveFavouriteIds(next);
  }, []);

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

      const duplicate =
        normalizeName(trimmed) === normalizeName(FAVOURITES_PLAYLIST_NAME) ||
        playlists.some(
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

      const duplicate =
        normalizeName(trimmed) === normalizeName(FAVOURITES_PLAYLIST_NAME) ||
        playlists.some(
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
    favouriteSongIds,
    playHistory,
    refresh,
    refreshFavourites,
    toggleFavourite,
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
