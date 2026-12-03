// src/app/playlist/[id].tsx — Playlist detail screen (owner: Adrian)
// Handles user playlists, the built-in Favourites playlist, and albums opened from Library.

import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useState } from "react";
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
import {
  FAVOURITES_PLAYLIST_ID,
  FAVOURITES_PLAYLIST_NAME,
  useLibrary,
} from "@/context/LibraryContext";
import { usePlayer } from "@/context/PlayerContext";
import { colors, radius, sizes, spacing } from "@/theme";
import type { Song } from "@/types";

const ALBUM_PREFIX = "album:";

export default function PlaylistDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const {
    songs,
    playlists,
    favouriteSongIds,
    refreshFavourites,
    toggleFavourite,
    addSongs,
    removeSongFromPlaylist,
  } = useLibrary();
  const { current, playSongs, shuffle, toggleShuffle } = usePlayer();
  const [addSongsOpen, setAddSongsOpen] = useState(false);

  const isAlbum = typeof id === "string" && id.startsWith(ALBUM_PREFIX);
  const isFavourites = id === FAVOURITES_PLAYLIST_ID;
  const decodedAlbumName = isAlbum
    ? decodeURIComponent(id.slice(ALBUM_PREFIX.length))
    : null;

  useFocusEffect(
    useCallback(() => {
      if (isFavourites) {
        void refreshFavourites();
      }
    }, [isFavourites, refreshFavourites]),
  );

  const playlist = useMemo(
    () =>
      !isAlbum && !isFavourites && id
        ? (playlists.find((p) => p.id === id) ?? null)
        : null,
    [isAlbum, isFavourites, id, playlists],
  );

  const trackList = useMemo<Song[]>(() => {
    if (isAlbum && decodedAlbumName) {
      return songs.filter((song) => song.album === decodedAlbumName);
    }
    const byId = new Map(songs.map((song) => [song.id, song]));
    if (isFavourites) {
      return favouriteSongIds
        .map((songId) => byId.get(songId))
        .filter((song): song is Song => song !== undefined);
    }
    if (!playlist) return [];
    return playlist.songIds
      .map((songId) => byId.get(songId))
      .filter((song): song is Song => song !== undefined);
  }, [isAlbum, isFavourites, decodedAlbumName, favouriteSongIds, playlist, songs]);

  const title = isAlbum
    ? (decodedAlbumName ?? "Album")
    : isFavourites
      ? FAVOURITES_PLAYLIST_NAME
      : (playlist?.name ?? "");
  const notFound = isAlbum ? trackList.length === 0 : !isFavourites && !playlist;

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
  // decide whether to randomise the queue it builds. Picking a random startIndex ensures
  // the first song is shuffled too while still preserving the original order if shuffle is
  // turned off later.
  function handleShuffle() {
    if (trackList.length === 0) return;
    if (!shuffle) toggleShuffle();
    const startIndex = Math.floor(Math.random() * trackList.length);
    playSongs(trackList, startIndex);
    router.push("/now-playing");
  }

  function handleToggleSong(songId: string, currentlyAdded: boolean) {
    if (isFavourites) {
      void toggleFavourite(songId);
      return;
    }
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
              {isFavourites ? (
                <View style={styles.favouritesHeroTile}>
                  <Ionicons name="heart" size={38} color={colors.recordLabel} />
                </View>
              ) : (
                <ArtworkTile
                  seed={coverSong?.album ?? title}
                  uri={coverSong?.artworkUri}
                  size={88}
                  cornerRadius={radius.md}
                  icon={isAlbum ? "disc-outline" : "musical-notes-outline"}
                />
              )}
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
            icon={isFavourites ? "heart-outline" : "musical-notes-outline"}
            title={isFavourites ? "No favourite songs yet" : "No songs yet"}
            message={
              isFavourites
                ? "Tap the heart on Now playing, or add songs from your library."
                : "Add songs from your library to start this playlist."
            }
            actionLabel={!isAlbum ? "Add songs" : undefined}
            onAction={!isAlbum ? () => setAddSongsOpen(true) : undefined}
          />
        }
        renderItem={({ item, index }) => (
          <SongRow
            song={item}
            active={current?.id === item.id}
            onPress={() => handlePlay(index)}
            accessibilityHint="Plays this song"
            trailing={
              isFavourites ? (
                <IconButton
                  icon="heart"
                  color="recordLabel"
                  size={20}
                  onPress={() => void toggleFavourite(item.id)}
                  accessibilityLabel={`Remove ${item.title} from ${FAVOURITES_PLAYLIST_NAME}`}
                />
              ) : undefined
            }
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

      {(playlist || isFavourites) && (
        <AddSongsModal
          visible={addSongsOpen}
          playlistName={title}
          songs={songs}
          selectedSongIds={
            isFavourites ? favouriteSongIds : (playlist?.songIds ?? [])
          }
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
  favouritesHeroTile: {
    width: 88,
    height: 88,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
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
