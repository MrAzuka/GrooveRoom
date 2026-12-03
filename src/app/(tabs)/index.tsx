/* src/app/(tabs)/index.tsx — Library tab (owner: Adrian)
 * Displays the record shelf of albums, songs list, and artists view
 * The account icon in the header links to Ebube's sign-in screen */

import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Linking, ScrollView, StyleSheet, View } from "react-native";

import { ALBUM_CARD_WIDTH, AlbumCard, SongRow } from "@/components/library";
import {
  AppText,
  Chip,
  EmptyState,
  IconButton,
  ScreenContainer,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useLibrary } from "@/context/LibraryContext";
import { usePlayer } from "@/context/PlayerContext";
import { colors, radius, spacing } from "@/theme";
import type { Song } from "@/types";

type LibraryFilter = "albums" | "songs" | "artists";

type AlbumGroup = {
  album: string;
  artist: string;
  artworkUri?: string;
  songs: Song[];
};

type ArtistGroup = {
  artist: string;
  songs: Song[];
};

function LibrarySkeleton() {
  return (
    <View
      style={styles.skeletonWrap}
      accessible
      accessibilityLabel="Looking for songs in your library"
      accessibilityState={{ busy: true }}
    >
      <AppText variant="heading" style={styles.sectionHeading}>
        Record shelf
      </AppText>
      <View style={styles.skeletonShelf}>
        {[0, 1, 2].map((key) => (
          <View key={key} style={styles.skeletonAlbum}>
            <View style={styles.skeletonArt} />
            <View style={styles.skeletonLineWide} />
            <View style={styles.skeletonLineShort} />
          </View>
        ))}
      </View>

      <AppText variant="heading" style={styles.sectionHeading}>
        Recently played
      </AppText>
      {[0, 1, 2, 3].map((key) => (
        <View key={key} style={styles.skeletonRow}>
          <View style={styles.skeletonThumb} />
          <View style={styles.skeletonRowText}>
            <View style={styles.skeletonLineWide} />
            <View style={styles.skeletonLineShort} />
          </View>
        </View>
      ))}
    </View>
  );
}

export default function LibraryScreen() {
  const { user } = useAuth();
  const { current, playSongs } = usePlayer();
  const {
    permission,
    requestPermission,
    loading,
    error,
    songs,
    playHistory,
    refresh,
  } = useLibrary();

  const [filter, setFilter] = useState<LibraryFilter>("albums");

  const albums = useMemo<AlbumGroup[]>(() => {
    const map = new Map<string, AlbumGroup>();
    for (const song of songs) {
      const existing = map.get(song.album);
      if (existing) {
        existing.songs.push(song);
      } else {
        map.set(song.album, {
          album: song.album,
          artist: song.artist,
          artworkUri: song.artworkUri,
          songs: [song],
        });
      }
    }
    return Array.from(map.values());
  }, [songs]);

  const artists = useMemo<ArtistGroup[]>(() => {
    const map = new Map<string, Song[]>();
    for (const song of songs) {
      const list = map.get(song.artist) ?? [];
      list.push(song);
      map.set(song.artist, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([artist, artistSongs]) => ({ artist, songs: artistSongs }));
  }, [songs]);

  const recentlyPlayed = useMemo<Song[]>(() => {
    if (playHistory.length === 0) return songs.slice(0, 6);
    const byId = new Map(songs.map((s) => [s.id, s]));
    const seen = new Set<string>();
    const result: Song[] = [];
    for (const entry of playHistory) {
      if (seen.has(entry.songId)) continue;
      const found = byId.get(entry.songId);
      if (found) {
        seen.add(entry.songId);
        result.push(found);
      }
      if (result.length >= 10) break;
    }
    return result.length > 0 ? result : songs.slice(0, 6);
  }, [playHistory, songs]);

  function handleOpenAlbum(albumName: string) {
    router.push({
      pathname: "/playlist/[id]",
      params: { id: `album:${encodeURIComponent(albumName)}` },
    });
  }

  // Starts the tapped song and opens Now playing. The list the song came from becomes
  // the queue, so Next and Previous walk the rest of that shelf rather than stopping
  // after one track.
  function handleSelectSong(trackList: Song[], startIndex: number) {
    if (trackList.length === 0) return;
    playSongs(trackList, startIndex);
    router.push("/now-playing");
  }

  const songCountText = loading
    ? "Looking for songs..."
    : permission === "denied"
      ? "No access to music"
      : songs.length === 1
        ? "1 song in your library"
        : `${songs.length} songs in your library`;

  return (
    <ScreenContainer>
      {/* Header — keeps the Account icon opening Ebube's sign-in screen */}
      <View style={styles.header}>
        <View style={styles.headerTitleGroup}>
          <AppText variant="display">Library</AppText>
          <AppText variant="small" color="textMuted">
            {songCountText}
          </AppText>
        </View>
        {/* Jamendo requires the app to credit artists and link back to each track, so
            the Credits screen needs a way in from the main screen. */}
        <IconButton
          icon="information-circle-outline"
          size={28}
          accessibilityLabel="Music credits"
          accessibilityHint="Shows the artists and licences for the music"
          onPress={() => router.push("/credits")}
        />
        <IconButton
          icon="person-circle-outline"
          activeIcon="person-circle"
          active={user !== null}
          size={28}
          accessibilityLabel={
            user ? `Account, signed in as ${user.email}` : "Account"
          }
          accessibilityHint={
            user
              ? "Manage your account or sign out"
              : "Sign in or create an account"
          }
          onPress={() => router.push("/sign-in")}
        />
      </View>

      {/* Filter chips disabled while loading */}
      {permission === "granted" && !error && (loading || songs.length > 0) && (
        <View
          style={[styles.chipsRow, loading && styles.chipsDisabled]}
          pointerEvents={loading ? "none" : "auto"}
        >
          <Chip
            label="Albums"
            selected={filter === "albums"}
            onPress={() => setFilter("albums")}
          />
          <Chip
            label="Songs"
            selected={filter === "songs"}
            onPress={() => setFilter("songs")}
          />
          <Chip
            label="Artists"
            selected={filter === "artists"}
            onPress={() => setFilter("artists")}
          />
        </View>
      )}

      {/* Body states: denied -> loading -> error -> empty -> content */}
      {permission === "denied" ? (
        <EmptyState
          icon="lock-closed-outline"
          title="groove-room can't see your music"
          message="Access to music and audio is turned off. Your songs stay on this device and are never uploaded."
          actionLabel="Open settings"
          onAction={() => {
            void Linking.openSettings();
            void requestPermission();
          }}
        />
      ) : loading ? (
        <LibrarySkeleton />
      ) : error ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Couldn't load your library"
          message={error}
          actionLabel="Try again"
          onAction={() => void refresh()}
          tone="error"
        />
      ) : songs.length === 0 ? (
        <EmptyState
          icon="musical-notes-outline"
          title="No songs found yet"
          message="Add audio tracks to your library, then check again."
          actionLabel="Check again"
          onAction={() => void refresh()}
        />
      ) : filter === "albums" ? (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <AppText variant="heading" style={styles.sectionHeading}>
            Record shelf
          </AppText>
          <FlatList
            data={albums}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.album}
            contentContainerStyle={styles.albumShelf}
            ItemSeparatorComponent={() => <View style={styles.albumGap} />}
            renderItem={({ item }) => (
              <AlbumCard
                album={item.album}
                artist={item.artist}
                artworkUri={item.artworkUri}
                songCount={item.songs.length}
                onPress={() => handleOpenAlbum(item.album)}
              />
            )}
          />

          <AppText
            variant="heading"
            style={[styles.sectionHeading, styles.recentHeading]}
          >
            {playHistory.length > 0 ? "Recently played" : "Tracks"}
          </AppText>
          {recentlyPlayed.map((song, index) => (
            <SongRow
              key={song.id}
              song={song}
              active={current?.id === song.id}
              onPress={() => handleSelectSong(recentlyPlayed, index)}
              accessibilityHint="Plays this song"
            />
          ))}
        </ScrollView>
      ) : filter === "songs" ? (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.scrollContent}
          renderItem={({ item, index }) => (
            <SongRow
              song={item}
              showAlbum
              active={current?.id === item.id}
              onPress={() => handleSelectSong(songs, index)}
              accessibilityHint="Plays this song"
            />
          )}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {artists.map((group) => {
            const countLabel =
              group.songs.length === 1
                ? "1 song"
                : `${group.songs.length} songs`;
            return (
              <View key={group.artist} style={styles.artistSection}>
                <View style={styles.artistHeader}>
                  <AppText variant="heading">{group.artist}</AppText>
                  <AppText variant="small" color="textMuted">
                    {countLabel}
                  </AppText>
                </View>
                {group.songs.map((song, index) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    showAlbum
                    active={current?.id === song.id}
                    onPress={() => handleSelectSong(group.songs, index)}
                    accessibilityHint="Plays this song"
                  />
                ))}
              </View>
            );
          })}
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    paddingTop: spacing.sm,
  },
  headerTitleGroup: {
    // Takes the spare width so the Credits and Account icons sit together on the right.
    flex: 1,
    gap: 2,
  },
  chipsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  chipsDisabled: {
    opacity: 0.45,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  sectionHeading: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  recentHeading: {
    paddingTop: spacing.xl,
  },
  albumShelf: {
    paddingHorizontal: spacing.lg,
  },
  albumGap: {
    width: spacing.md,
  },
  artistSection: {
    paddingTop: spacing.md,
  },
  artistHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  skeletonWrap: {
    flex: 1,
  },
  skeletonShelf: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  skeletonAlbum: {
    width: ALBUM_CARD_WIDTH,
    gap: spacing.sm,
  },
  skeletonArt: {
    width: ALBUM_CARD_WIDTH,
    height: ALBUM_CARD_WIDTH,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  skeletonRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  skeletonThumb: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  skeletonRowText: {
    flex: 1,
    gap: spacing.sm,
  },
  skeletonLineWide: {
    height: 14,
    width: "65%",
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  skeletonLineShort: {
    height: 12,
    width: "40%",
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
});