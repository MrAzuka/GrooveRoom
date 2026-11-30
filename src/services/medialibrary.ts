// src/services/mediaLibrary.ts (owner: Adrian)
// Loads the bundled track list from assets/music/ (with credits) into Song[].

import type { Song, TrackCredit } from "@/types";

type BundledTrackRecord = {
  song: Song;
  credit: TrackCredit;
};

// can be built and tested immediately. Replace URIs and credits once the 15–20
// royalty-free tracks are placed in assets/music/.
const BUNDLED_CATALOG: BundledTrackRecord[] = [
  {
    song: {
      id: "track-1",
      uri: "",
      title: "Slow Weather",
      artist: "Marlo Vane",
      album: "Copper Hours",
      durationMs: 222_000, // 3:42
    },
    credit: {
      songId: "track-1",
      licence: "Sample placeholder — replace with CC0 / CC-BY asset",
      source: "groove-room Design Package",
    },
  },
  {
    song: {
      id: "track-2",
      uri: "",
      title: "Night Bus Radio",
      artist: "The Pale Harbors",
      album: "Lowlight Avenue",
      durationMs: 245_000, // 4:05
    },
    credit: {
      songId: "track-2",
      licence: "Sample placeholder — replace with CC0 / CC-BY asset",
      source: "groove-room Design Package",
    },
  },
  {
    song: {
      id: "track-3",
      uri: "",
      title: "Paper Lanterns",
      artist: "Kestrel & Moon",
      album: "Static Orchard",
      durationMs: 178_000, // 2:58
    },
    credit: {
      songId: "track-3",
      licence: "Sample placeholder — replace with CC0 / CC-BY asset",
      source: "groove-room Design Package",
    },
  },
  {
    song: {
      id: "track-4",
      uri: "",
      title: "Tidewater",
      artist: "Dune Parade",
      album: "Saltline",
      durationMs: 311_000, // 5:11
    },
    credit: {
      songId: "track-4",
      licence: "Sample placeholder — replace with CC0 / CC-BY asset",
      source: "groove-room Design Package",
    },
  },
  {
    song: {
      id: "track-5",
      uri: "",
      title: "Sundial Club",
      artist: "Rue Calloway",
      album: "Slowburn Radio",
      durationMs: 209_000, // 3:29
    },
    credit: {
      songId: "track-5",
      licence: "Sample placeholder — replace with CC0 / CC-BY asset",
      source: "groove-room Design Package",
    },
  },
  {
    song: {
      id: "track-6",
      uri: "",
      title: "Honey Static",
      artist: "Kestrel & Moon",
      album: "Static Orchard",
      durationMs: 230_000, // 3:50
    },
    credit: {
      songId: "track-6",
      licence: "Sample placeholder — replace with CC0 / CC-BY asset",
      source: "groove-room Design Package",
    },
  },
  {
    song: {
      id: "track-7",
      uri: "",
      title: "Slow Dancing in the Rain",
      artist: "The Pale Harbors",
      album: "Lowlight Avenue",
      durationMs: 258_000, // 4:18
    },
    credit: {
      songId: "track-7",
      licence: "Sample placeholder — replace with CC0 / CC-BY asset",
      source: "groove-room Design Package",
    },
  },
];

export const SAMPLE_SONGS: Song[] = BUNDLED_CATALOG.map((entry) => entry.song);

export const TRACK_CREDITS: TrackCredit[] = BUNDLED_CATALOG.map(
  (entry) => entry.credit,
);

// Loads the bundled tracks into Song[].
export async function loadBundledSongs(): Promise<Song[]> {
  return BUNDLED_CATALOG.map((entry) => ({ ...entry.song }));
}
