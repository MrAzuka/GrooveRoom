// src/context/PlayerContext.tsx (owner: Sophia)
// Stores the music player's state so all screens can access it.
// usePlayer() provides general playback information, while usePlayerProgress() provides frequent updates (twice per second) for the seek bar and mini player.

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react';
import type { AudioStatus } from 'expo-audio';

import { useLibrary } from '@/context/LibraryContext';
import * as audio from '@/services/audio';
import type { RepeatMode, Song } from '@/types';

export type PlayerContextValue = {
  current: Song | null;
  queue: Song[];   // full play order, current song included
  index: number;   // where current sits in queue
  upNext: Song[];  // songs after current (Queue screen)
  isPlaying: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  volume: number;  // 0 to 1
  error: string | null;
  playSongs: (songs: Song[], startIndex?: number) => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seekTo: (ms: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setVolume: (v: number) => void;
  removeUpNext: (i: number) => void;
  moveUpNext: (from: number, to: number) => void;
  clearUpNext: () => void;
  clearError: () => void;
};

// This is specifically for tracking song progress
export type PlayerProgress = { positionMs: number; durationMs: number };

const noop = () => {};
// Safe fallback so screens don't crash before @David mounts the provider 
const PlayerContext = createContext<PlayerContextValue>({
  current: null, queue: [], index: 0, upNext: [], isPlaying: false,
  shuffle: false, repeat: 'off', volume: 1, error: null,
  playSongs: noop, togglePlay: noop, next: noop, previous: noop, seekTo: noop,
  toggleShuffle: noop, cycleRepeat: noop, setVolume: noop,
  removeUpNext: noop, moveUpNext: noop, clearUpNext: noop, clearError: noop,
});

const ProgressContext = createContext<PlayerProgress>({ positionMs: 0, durationMs: 0 });

const MISSING = (title: string) => `"${title}" can't be played. The file was moved or deleted.`;

// Randomizes the order of the list by randomly swapping items to shuffle their order
function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const { logPlay } = useLibrary();

  const [queue, setQueue] = useState<Song[]>([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [volume, setVolumeState] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<PlayerProgress>({ positionMs: 0, durationMs: 0 });

  // Latest values for the audio callback, which outlives any single render
  const queueRef = useRef<Song[]>([]);
  const indexRef = useRef(0);
  const originalRef = useRef<Song[]>([]); // order before shuffle, to restore it
  const shuffleRef = useRef(false);
  const repeatRef = useRef<RepeatMode>('off');
  const volumeRef = useRef(1);
  const positionRef = useRef(0);

  // Updates the current song queue and song index in both the refs and React state
  const commit = useCallback((q: Song[], i: number) => {
    queueRef.current = q;
    indexRef.current = i;
    setQueue(q);
    setIndex(i);
  }, []);

  // Records that the user played this song in their listening history
  const startAt = useCallback(async (q: Song[], i: number) => {
    const song = q[i];
    if (!song) return;
    commit(q, i);
    setError(null);
    positionRef.current = 0;
    setProgress({ positionMs: 0, durationMs: song.durationMs });
    await audio.init();
    if (!audio.load(song, volumeRef.current)) {
      setIsPlaying(false);
      setError(MISSING(song.title));
      return;
    }
    audio.play();
    void logPlay(song.id); // For you reads this history
  }, [commit, logPlay]);

  // Decides what happens when a song finishes, based on the repeat setting and queue.
  const handleEnd = useCallback(() => {
    const q = queueRef.current, i = indexRef.current;
    if (repeatRef.current === 'one') { 
      audio.seek(0); 
      audio.play(); 
      return; 
    }
    if (i + 1 < q.length) void startAt(q, i + 1);
    else if (repeatRef.current === 'all' && q.length) void startAt(q, 0);
    else { 
      audio.pause(); 
      audio.seek(0); 
      setIsPlaying(false); 
    }
  }, [startAt]);

  // Status handler kept in a ref, refreshed after each render (not during it)
  const statusRef = useRef<(status: AudioStatus) => void>(noop);
  useEffect(() => {
    statusRef.current = (status) => {
      setIsPlaying(status.playing);
      positionRef.current = Math.round(status.currentTime * 1000);
      setProgress((p) => ({
        positionMs: positionRef.current,
        durationMs: status.duration > 0 ? Math.round(status.duration * 1000) : p.durationMs,
      }));
      if (status.error) {
        const cur = queueRef.current[indexRef.current];
        setError(cur ? MISSING(cur.title) : status.error);
      }
      if (status.didJustFinish) handleEnd();
    };
  });
  // Passes audio updates to the stored function so the app can update playback status and progress
  useEffect(() => {
    audio.onStatus((status) => statusRef.current(status));
    return () => audio.release();
  }, []);

  // Starts playing a song list from the selected position, shuffling the remaining songs if shuffle is on
  const playSongs = useCallback((songs: Song[], startIndex = 0) => {
    if (!songs.length) return;
    const start = Math.min(Math.max(startIndex, 0), songs.length - 1);
    if (shuffleRef.current) {
      originalRef.current = songs;
      const rest = songs.filter((_, k) => k !== start);
      void startAt([songs[start], ...shuffled(rest)], 0);
    } else {
      void startAt(songs, start);
    }
  }, [startAt]);

  // Pauses the music if it's playing, or resumes playback if it's paused
  const togglePlay = useCallback(() => {
    if (!queueRef.current.length) return;
    if (isPlaying) audio.pause();
    else audio.play();
  }, [isPlaying]);

  // Skips to the next song, or returns to the first song if repeat is enabled
  const next = useCallback(() => {
    const q = queueRef.current, i = indexRef.current;
    if (i + 1 < q.length) void startAt(q, i + 1);
    else if (repeatRef.current !== 'off' && q.length) void startAt(q, 0);
  }, [startAt]);

  // Plays the previous song, or restarts the current song if it's past 3 seconds or first in the queue
  const previous = useCallback(() => {
    const i = indexRef.current;
    // Usual player behaviour: after 3 s, Previous restarts the current song
    if (positionRef.current > 3000 || i === 0) { audio.seek(0); return; }
    void startAt(queueRef.current, i - 1);
  }, [startAt]);

  // Jumps to the selected time in the song and updates the playback progress
  const seekTo = useCallback((ms: number) => {
    positionRef.current = ms;
    setProgress((p) => ({ ...p, positionMs: ms }));
    audio.seek(ms);
  }, []);

  // Shuffles the remaining songs while keeping the current song first, or restores the original order
  const toggleShuffle = useCallback(() => {
    const q = queueRef.current, i = indexRef.current, cur = q[i];
    if (!shuffleRef.current) {
      originalRef.current = q;
      const rest = q.filter((_, k) => k !== i);
      commit(cur ? [cur, ...shuffled(rest)] : shuffled(rest), 0);
    } else {
      const orig = originalRef.current;
      commit(orig, cur ? Math.max(0, orig.findIndex((s) => s.id === cur.id)) : 0);
    }
    shuffleRef.current = !shuffleRef.current;
    setShuffle(shuffleRef.current);
  }, [commit]);

  // Cycles through repeat off, repeat all, and repeat one
  const cycleRepeat = useCallback(() => {
    const order: RepeatMode[] = ['off', 'all', 'one'];
    const nextMode = order[(order.indexOf(repeatRef.current) + 1) % order.length];
    repeatRef.current = nextMode;
    setRepeat(nextMode);
  }, []);

  // Sets the music volume and makes sure it stays between 0 and 1
  const setVolume = useCallback((v: number) => {
    const clamped = Math.min(1, Math.max(0, v));
    volumeRef.current = clamped;
    setVolumeState(clamped);
    audio.setVolume(clamped);
  }, []);

  // Removes a selected song from the upcoming queue and updates the saved order if shuffle is on
  const removeUpNext = useCallback((k: number) => {
    const q = [...queueRef.current];
    const [removed] = q.splice(indexRef.current + 1 + k, 1);
    if (removed && shuffleRef.current) {
      const o = [...originalRef.current];
      const at = o.findIndex((s) => s.id === removed.id);
      if (at >= 0) o.splice(at, 1);
      originalRef.current = o;
    }
    commit(q, indexRef.current);
  }, [commit]);

  // Moves a song to a different position in the upcoming queue
  const moveUpNext = useCallback((from: number, to: number) => {
    const i = indexRef.current;
    const up = queueRef.current.slice(i + 1);
    const [item] = up.splice(from, 1);
    if (!item) return;
    up.splice(to, 0, item);
    commit([...queueRef.current.slice(0, i + 1), ...up], i);
  }, [commit]);

  // Removes all upcoming songs while keeping the current song in the queue
  const clearUpNext = useCallback(() => {
    const cur = queueRef.current[indexRef.current];
    if (!cur) return;
    originalRef.current = [cur];
    commit([cur], 0);
  }, [commit]);

  // Clears the current playback error message
  const clearError = useCallback(() => setError(null), []);

  const current = queue[index] ?? null;

  // Collects the player's information and controls into one shared object
  const value = useMemo<PlayerContextValue>(() => ({
    current, queue, index, upNext: queue.slice(index + 1), isPlaying,
    shuffle, repeat, volume, error,
    playSongs, togglePlay, next, previous, seekTo, toggleShuffle, cycleRepeat,
    setVolume, removeUpNext, moveUpNext, clearUpNext, clearError,
  }), [current, queue, index, isPlaying, shuffle, repeat, volume, error,
      playSongs, togglePlay, next, previous, seekTo, toggleShuffle, cycleRepeat,
      setVolume, removeUpNext, moveUpNext, clearUpNext, clearError]);

  return (
    <PlayerContext.Provider value={value}>
      <ProgressContext.Provider value={progress}>{children}</ProgressContext.Provider>
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);
export const usePlayerProgress = () => useContext(ProgressContext);