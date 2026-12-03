// src/app/(tabs)/playlists.tsx — Playlists tab (owner: Adrian)
// Lists the built-in Favourites playlist and user playlists with song counts and total duration,
// plus the New playlist dialog.

import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import {
  ArtworkTile,
  CreatePlaylistDialog,
  formatTotalDuration,
} from "@/components/library";
import {
  AppText,
  Button,
  EmptyState,
  LoadingState,
  ScreenContainer,
} from "@/components/ui";
import {
  FAVOURITES_PLAYLIST_ID,
  FAVOURITES_PLAYLIST_NAME,
  useLibrary,
} from "@/context/LibraryContext";
import { colors, radius, spacing } from "@/theme";
import type { Playlist, Song } from "@/types";

const PLAYLIST_ROW_HEIGHT = 72;

export default function PlaylistsScreen() {
  const {
    loading,
    error,
    songs,
    playlists,
    favouriteSongIds,
    createPlaylist,
    refresh,
    refreshFavourites,
  } = useLibrary();
  const [dialogVisible, setDialogVisible] = useState(false);

  // Now playing writes favourites directly to AsyncStorage, so reload them whenever this tab regains focus.
  useFocusEffect(
    useCallback(() => {
      void refreshFavourites();
    }, [refreshFavourites]),
  );

  const songById = useMemo(
    () => new Map<string, Song>(songs.map((song) => [song.id, song])),
    [songs],
  );

  const favouriteSongs = useMemo(
    () =>
      favouriteSongIds
        .map((id) => songById.get(id))
        .filter((song): song is Song => song !== undefined),
    [favouriteSongIds, songById],
  );

  const favouriteTotalMs = useMemo(
    () => favouriteSongs.reduce((sum, song) => sum + song.durationMs, 0),
    [favouriteSongs],
  );

  const favouriteCountText =
    favouriteSongs.length === 1 ? "1 song" : `${favouriteSongs.length} songs`;
  const favouriteMetaText =
    favouriteSongs.length > 0
      ? `${favouriteCountText} · ${formatTotalDuration(favouriteTotalMs)}`
      : "0 songs · Tap the heart on Now playing";

  const existingNames = useMemo(
    () => [FAVOURITES_PLAYLIST_NAME, ...playlists.map((playlist) => playlist.name)],
    [playlists],
  );

  async function handleCreatePlaylist(
    name: string,
  ): Promise<{ error: string | null }> {
    const result = await createPlaylist(name);
    if (result.error || !result.playlist) {
      return { error: result.error ?? "Could not create playlist." };
    }
    setDialogVisible(false);
    router.push({
      pathname: "/playlist/[id]",
      params: { id: result.playlist.id },
    });
    return { error: null };
  }

  function renderPlaylistRow({ item }: { item: Playlist }) {
    const playlistSongs = item.songIds
      .map((id) => songById.get(id))
      .filter((song): song is Song => song !== undefined);

    const totalMs = playlistSongs.reduce(
      (sum, song) => sum + song.durationMs,
      0,
    );
    const countText =
      playlistSongs.length === 1 ? "1 song" : `${playlistSongs.length} songs`;
    const metaText =
      playlistSongs.length > 0
        ? `${countText} · ${formatTotalDuration(totalMs)}`
        : countText;

    const coverSong = playlistSongs[0];

    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/playlist/[id]",
            params: { id: item.id },
          })
        }
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, ${metaText}`}
        accessibilityHint="Opens playlist details"
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <ArtworkTile
          seed={coverSong?.album ?? item.name}
          uri={coverSong?.artworkUri}
          size={56}
          cornerRadius={radius.sm}
          icon={
            playlistSongs.length > 0 ? "musical-notes-outline" : "list-outline"
          }
        />
        <View style={styles.rowText}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {item.name}
          </AppText>
          <AppText variant="small" color="textMuted" numberOfLines={1}>
            {metaText}
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <AppText variant="display">Playlists</AppText>
        <Button
          title="New"
          icon="add"
          onPress={() => setDialogVisible(true)}
          accessibilityLabel="New playlist"
          style={styles.newButton}
        />
      </View>

      {loading ? (
        <LoadingState label="Loading playlists..." />
      ) : error ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Couldn't load playlists"
          message={error}
          actionLabel="Try again"
          onAction={() => void refresh()}
          tone="error"
        />
      ) : (
        <FlatList
          data={playlists}
          keyExtractor={(item) => item.id}
          renderItem={renderPlaylistRow}
          contentContainerStyle={
            playlists.length === 0 ? styles.emptyListContent : styles.listContent
          }
          ListHeaderComponent={
            <View>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/playlist/[id]",
                    params: { id: FAVOURITES_PLAYLIST_ID },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`${FAVOURITES_PLAYLIST_NAME}, ${favouriteMetaText}`}
                accessibilityHint="Opens your favourite songs"
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <View style={styles.favouritesTile}>
                  <Ionicons name="heart" size={26} color={colors.recordLabel} />
                </View>
                <View style={styles.rowText}>
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {FAVOURITES_PLAYLIST_NAME}
                  </AppText>
                  <AppText variant="small" color="textMuted" numberOfLines={1}>
                    {favouriteMetaText}
                  </AppText>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={colors.textMuted}
                />
              </Pressable>
              {playlists.length > 0 && (
                <AppText variant="heading" style={styles.sectionHeading}>
                  Your playlists
                </AppText>
              )}
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon="list-outline"
              title="No custom playlists yet"
              message="Group songs so you can play them together later."
              actionLabel="New playlist"
              onAction={() => setDialogVisible(true)}
            />
          }
        />
      )}

      <CreatePlaylistDialog
        visible={dialogVisible}
        existingNames={existingNames}
        onClose={() => setDialogVisible(false)}
        onSubmit={handleCreatePlaylist}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  newButton: {
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingBottom: spacing.xxl,
  },
  emptyListContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  sectionHeading: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  favouritesTile: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    minHeight: PLAYLIST_ROW_HEIGHT,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  rowPressed: {
    backgroundColor: colors.surface,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
});
