// src/app/playlist/[id].tsx — Playlist detail screen (owner: Adrian)
// Also reuses the same layout for albums opened from Library (without Add songs).

import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import {
  AddSongsModal,
  ArtworkTile,
  formatTotalDuration,
  SongRow,
} from "@/components/library";
import {
  AppText,
  Button,
  EmptyState,
  IconButton,
  ScreenContainer,
} from "@/components/ui";
import { useLibrary } from "@/context/LibraryContext";
import { usePlayer } from "@/context/PlayerContext";
import { colors, radius, sizes, spacing } from "@/theme";
import type { Song } from "@/types";

const ALBUM_PREFIX = "album:";

export default function PlaylistDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { songs, playlists, addSongs, removeSongFromPlaylist } = useLibrary();
  const { playSongs, shuffle, toggleShuffle } = usePlayer();
  const [addSongsOpen, setAddSongsOpen] = useState(false);

  const isAlbum = typeof id === "string" && id.startsWith(ALBUM_PREFIX);
  const decodedAlbumName = isAlbum
    ? decodeURIComponent(id.slice(ALBUM_PREFIX.length))
    : null;

  const playlist = useMemo(
    () =>
      !isAlbum && id ? (playlists.find((p) => p.id === id) ?? null) : null,
    [isAlbum, id, playlists],
  );

  const trackList = useMemo<Song[]>(() => {
    if (isAlbum && decodedAlbumName) {
      return songs.filter((song) => song.album === decodedAlbumName);
    }
    if (!playlist) return [];
    const byId = new Map(songs.map((song) => [song.id, song]));
    return playlist.songIds
      .map((songId) => byId.get(songId))
      .filter((song): song is Song => song !== undefined);
  }, [isAlbum, decodedAlbumName, playlist, songs]);

  const title = isAlbum
    ? (decodedAlbumName ?? "Album")
    : (playlist?.name ?? "");
  const notFound = isAlbum ? trackList.length === 0 : !playlist;

  const totalMs = useMemo(
    () => trackList.reduce((sum, song) => sum + song.durationMs, 0),
    [trackList],
  );

  const countText =
    trackList.length === 1 ? "1 song" : `${trackList.length} songs`;
  const subtitle =
    trackList.length > 0
      ? isAlbum
        ? `${trackList[0].artist} · ${countText} · ${formatTotalDuration(totalMs)}`
        : `${countText} · ${formatTotalDuration(totalMs)}`
      : countText;

  // Plays this album or playlist from the chosen song and opens Now playing. The whole
  // track list becomes the queue, so playback continues through the rest of it.
  function handlePlay(startIndex = 0) {
    if (trackList.length === 0) return;
    playSongs(trackList, startIndex);
    router.push("/now-playing");
  }

  // Shuffle has to be on BEFORE playSongs runs: playSongs reads the shuffle flag to
  // decide whether to randomise the queue it builds. toggleShuffle sets that flag
  // synchronously, so switching it on here takes effect on the very next line. Guarding
  // on `shuffle` keeps a second tap from turning it back off.
  function handleShuffle() {
    if (trackList.length === 0) return;
    if (!shuffle) toggleShuffle();
    playSongs(trackList, 0);
    router.push("/now-playing");
  }

  function handleToggleSong(songId: string, currentlyAdded: boolean) {
    if (!playlist) return;
    if (currentlyAdded) {
      void removeSongFromPlaylist(playlist.id, songId);
    } else {
      void addSongs(playlist.id, [songId]);
    }
  }

  if (notFound) {
    return (
      <ScreenContainer edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <IconButton
            icon="chevron-back"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
          />
        </View>
        <EmptyState
          icon="alert-circle-outline"
          title={isAlbum ? "Album not found" : "Playlist not found"}
          message="This collection is no longer available."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const coverSong = trackList[0];
  const hasSongs = trackList.length > 0;

  return (
    <ScreenContainer edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <IconButton
          icon="chevron-back"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
        />
      </View>

      <FlatList
        data={trackList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={
          !hasSongs ? styles.emptyListContent : styles.listContent
        }
        ListHeaderComponent={
          <View style={styles.hero}>
            <View style={styles.heroRow}>
              <ArtworkTile
                seed={coverSong?.album ?? title}
                uri={coverSong?.artworkUri}
                size={88}
                cornerRadius={radius.md}
                icon={isAlbum ? "disc-outline" : "musical-notes-outline"}
              />
              <View style={styles.heroText}>
                <AppText variant="title" numberOfLines={2}>
                  {title}
                </AppText>
                <AppText variant="small" color="textMuted" numberOfLines={1}>
                  {subtitle}
                </AppText>
              </View>
            </View>

            <View style={styles.actionRow}>
              <Button
                title="Play"
                icon="play"
                onPress={() => handlePlay(0)}
                disabled={!hasSongs}
                accessibilityHint="Plays this list from the beginning"
                style={styles.actionBtn}
              />
              <Button
                title="Shuffle"
                icon="shuffle"
                variant="secondary"
                onPress={handleShuffle}
                disabled={!hasSongs}
                accessibilityHint="Plays this list in shuffled order"
                style={styles.actionBtn}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="musical-notes-outline"
            title="No songs yet"
            message="Add songs from your library to start this playlist."
            actionLabel={!isAlbum ? "Add songs" : undefined}
            onAction={!isAlbum ? () => setAddSongsOpen(true) : undefined}
          />
        }
        renderItem={({ item, index }) => (
          <SongRow
            song={item}
            onPress={() => handlePlay(index)}
            accessibilityHint="Plays this song"
          />
        )}
        ListFooterComponent={
          !isAlbum && hasSongs ? (
            <View style={styles.footerWrap}>
              <Pressable
                onPress={() => setAddSongsOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Add songs"
                accessibilityHint={`Choose library songs to add to ${title}`}
                style={({ pressed }) => [
                  styles.addSongsFooterBtn,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="add" size={20} color={colors.accent} />
                <AppText variant="button" color="accent">
                  Add songs
                </AppText>
              </Pressable>
            </View>
          ) : undefined
        }
      />

      {playlist && (
        <AddSongsModal
          visible={addSongsOpen}
          playlistName={playlist.name}
          songs={songs}
          selectedSongIds={playlist.songIds}
          onToggleSong={handleToggleSong}
          onClose={() => setAddSongsOpen(false)}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.xs,
  },
  hero: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  heroText: {
    flex: 1,
    gap: spacing.xs,
  },
  actionRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  actionBtn: {
    flex: 1,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  footerWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  addSongsFooterBtn: {
    minHeight: sizes.touchTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
});
