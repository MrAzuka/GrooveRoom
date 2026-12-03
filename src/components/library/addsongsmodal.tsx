// src/components/library/AddSongsModal.tsx (owner: Adrian)
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText, EmptyState, IconButton } from "@/components/ui";
import { colors, fonts, radius, sizes, spacing } from "@/theme";
import type { Song } from "@/types";

import { SongRow } from "./songrow";

export type AddSongsModalProps = {
  visible: boolean;
  playlistName: string;
  songs: Song[];
  selectedSongIds: string[];
  onToggleSong: (songId: string, currentlyAdded: boolean) => void;
  onClose: () => void;
};

export function AddSongsModal({
  visible,
  playlistName,
  songs,
  selectedSongIds,
  onToggleSong,
  onClose,
}: AddSongsModalProps) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const selectedSet = useMemo(
    () => new Set(selectedSongIds),
    [selectedSongIds],
  );

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return songs;
    return songs.filter(
      (song) =>
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.album.toLowerCase().includes(q),
    );
  }, [songs, query]);

  const count = selectedSongIds.length;
  const countWord = count === 1 ? "1 song" : `${count} songs`;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {/* A Modal renders in its own view hierarchy, so it does not inherit the keyboard
          handling the rest of the app relies on. Without this the iOS keyboard covers the
          lower half of the song list, hiding the very songs the user is trying to add.
          This lifts the modal content above the keyboard instead. Android resizes the
          window by itself, so it needs no behaviour. */}
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.fill}
      >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <IconButton
            icon="chevron-back"
            accessibilityLabel="Back to playlist"
            onPress={onClose}
          />
          <AppText variant="title" style={styles.headerTitle} numberOfLines={1}>
            Add songs
          </AppText>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Done adding songs"
            style={({ pressed }) => [styles.doneBtn, pressed && styles.pressed]}
          >
            <AppText variant="button" color="accent">
              Done
            </AppText>
          </Pressable>
        </View>

        {/* search input */}
        <View style={styles.searchWrap}>
          <View style={[styles.searchField, focused && styles.searchFocused]}>
            <Ionicons
              name="search-outline"
              size={20}
              color={colors.textMuted}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Search your library"
              placeholderTextColor={colors.textMuted}
              returnKeyType="search"
              // returnKeyType only labels the key; without a handler it does nothing. Results
              // filter as you type, so the Search key just closes the keyboard.
              onSubmitEditing={() => Keyboard.dismiss()}
              accessibilityLabel="Search your library"
              style={styles.searchInput}
            />
            {query.length > 0 && (
              <IconButton
                icon="close"
                size={18}
                color="textMuted"
                accessibilityLabel="Clear search"
                onPress={() => setQuery("")}
              />
            )}
          </View>
          <AppText
            variant="small"
            color="textMuted"
            style={styles.sectionLabel}
          >
            ALL SONGS · {filteredSongs.length}
          </AppText>
        </View>

        {/* song picker */}
        <FlatList
          data={filteredSongs}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          // Lets the user swipe the list to put the keyboard away, so the picker stays
          // usable on a small screen without reaching for the Search key.
          keyboardDismissMode="on-drag"
          contentContainerStyle={
            filteredSongs.length === 0
              ? styles.emptyContainer
              : styles.listContent
          }
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No matching songs"
              message={`Nothing matches "${query.trim()}".`}
              actionLabel={query.trim() ? "Clear search" : undefined}
              onAction={query.trim() ? () => setQuery("") : undefined}
            />
          }
          renderItem={({ item }) => {
            const added = selectedSet.has(item.id);
            return (
              <SongRow
                song={item}
                showAlbum
                onPress={() => onToggleSong(item.id, added)}
                accessibilityHint={
                  added
                    ? `Remove from ${playlistName}`
                    : `Add to ${playlistName}`
                }
                trailing={
                  <IconButton
                    icon="add"
                    activeIcon="checkmark"
                    active={added}
                    filled={added}
                    onPress={() => onToggleSong(item.id, added)}
                    accessibilityLabel={
                      added
                        ? `Remove ${item.title} from ${playlistName}`
                        : `Add ${item.title} to ${playlistName}`
                    }
                    style={!added ? styles.addOutline : undefined}
                  />
                }
              />
            );
          }}
        />

        {/* confirmation status bar */}
        <View
          style={[
            styles.statusBar,
            { paddingBottom: Math.max(spacing.lg, insets.bottom) },
          ]}
          accessible
          accessibilityRole="text"
          accessibilityLabel={`${countWord} in ${playlistName}`}
        >
          <Ionicons
            name={count > 0 ? "checkmark" : "musical-notes-outline"}
            size={18}
            color={count > 0 ? colors.success : colors.textMuted}
          />
          <AppText
            variant="small"
            color={count > 0 ? "text" : "textMuted"}
            numberOfLines={1}
          >
            {count > 0
              ? `${countWord} in ${playlistName}`
              : `Tap + to add songs to ${playlistName}`}
          </AppText>
        </View>
      </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
  },
  doneBtn: {
    minWidth: sizes.touchTarget,
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.7,
  },
  searchWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  searchField: {
    height: 52,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  searchFocused: {
    borderColor: colors.accent,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  sectionLabel: {
    letterSpacing: 0.8,
  },
  listContent: {
    paddingBottom: spacing.lg,
  },
  emptyContainer: {
    flexGrow: 1,
  },
  addOutline: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: colors.tabBar,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
  },
});
