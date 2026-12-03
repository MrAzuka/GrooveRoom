// src/services/audio.ts (owner: Sophia)
// Handles all communication with expo-audio. PlayerContext uses these functions to control music playback without interacting with expo-audio directly
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioStatus,
} from 'expo-audio';
import Constants, { ExecutionEnvironment } from 'expo-constants';

import type { Song } from '@/types';

// Expo Go ignores our app.json plugins, so it has no background playback service.
// Lock-screen controls only work in a development build.
// (Declared below the imports rather than between them: JavaScript hoists imports
// to the top of the module whatever order they are written in, so a const sitting
// in the middle of them only looks like it runs first.)
const IN_EXPO_GO = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let player: AudioPlayer | null = null;
let modeReady = false;
let lockScreenOn = false;
let statusListener: ((status: AudioStatus) => void) | null = null;

export function onStatus(callback: (status: AudioStatus) => void) 
{
  statusListener = callback;
}

export async function init() {
  if (modeReady) return;
  await setAudioModeAsync({
    playsInSilentMode: true,      // iOS: play even with the mute switch on
    shouldPlayInBackground: true, // keep playing with the screen off
    interruptionMode: 'doNotMix', // required for lock-screen controls
  });
  modeReady = true;
}

// Gets the audio player or creates one if it doesn't already exist. Also listens for playback updates so the app knows the current audio status.
function getPlayer(): AudioPlayer {
  if (!player) {
    player = createAudioPlayer(null, { updateInterval: 500 });
    player.addListener(
      'playbackStatusUpdate',
      (status) => {
        statusListener?.(status);
      }
    );
  }
  return player;
}

// Loads a song and returns false when the song has no file to load
export function load(song: Song, volume: number): boolean {
  if (!song.uri) return false;
  const p = getPlayer();
  p.replace({ uri: song.uri });
  p.volume = volume;

  // Lock-screen controls. On Android these also keep playback alive past about 3 min in the background
  if (!IN_EXPO_GO) {
    const meta = {
      title: song.title,
      artist: song.artist,
      albumTitle: song.album,
      artworkUrl: song.artworkUri
    };

    try {
      if (!lockScreenOn) {
        p.setActiveForLockScreen(true, meta);
        lockScreenOn = true;
      } else {
        p.updateLockScreenMetadata(meta);
      }
    } catch {
      // Not supported on this platform; playback still works
    }
  }
  return true;
}

// The actual audio player controls (play, pause, seek (like fast-forward), and setVolume)
export const play = () => player?.play();
export const pause = () => player?.pause();
export const seek = (ms: number) => player?.seekTo(ms / 1000); // divide by 1000 since expo-audio uses seconds
export const setVolume = (v: number) => { if (player) player.volume = v; };

export function release() {
  if (lockScreenOn) {
    try {
      player?.clearLockScreenControls();
    } catch {}
  }

  player?.remove();
  player = null;
  lockScreenOn = false;
}