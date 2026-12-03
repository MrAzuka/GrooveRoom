// src/app/(tabs)/search.tsx — Search tab (owner: David)
// Search field, filter chips, and results grouped into Songs, Albums and Artists.
// The query lives in this tab's state, so leaving and coming back keeps the search.
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useDeferredValue, useMemo, useRef, useState, type ComponentRef } from "react";
import {
  Keyboard,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { ArtworkTile, SongRow } from "@/components/library";
import {
  AppText,
  Chip,
  EmptyState,
  IconButton,
  ListRow,
  LoadingState,
  ScreenContainer,
} from "@/components/ui";
import { useLibrary } from "@/context/LibraryContext";
import { usePlayer } from "@/context/PlayerContext";
import { colors, radius, sizes, spacing, type } from "@/theme";
import type { Song } from "@/types";
import {
  countResults,
  searchLibrary,
  type AlbumResult,
  type ArtistResult,
  type SearchFilter,
} from "@/utils/search";

const FILTERS: { value: SearchFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "songs", label: "Songs" },
  { value: "albums", label: "Albums" },
  { value: "artists", label: "Artists" },
];

type Row =
  | { kind: "song"; song: Song; index: number }
  | { kind: "album"; album: AlbumResult }
  | { kind: "artist"; artist: ArtistResult };

type Section = { title: string; data: Row[] };

function songCount(n: number): string {
  return n === 1 ? "1 song" : `${n} songs`;
}

export default function SearchScreen() {
  const { loading, error, songs, refresh } = useLibrary();
  const { current, playSongs } = usePlayer();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SearchFilter>("all");
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  // Typing stays responsive; results catch up a moment later
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(
    () => searchLibrary(songs, deferredQuery, filter),
    [songs, deferredQuery, filter],
  );

  const sections = useMemo<Section[]>(() => {
    const list: Section[] = [];
    if (results.songs.length > 0) {
      list.push({
        title: "Songs",
        data: results.songs.map((song, index) => ({ kind: "song", song, index })),
      });
    }
    if (results.albums.length > 0) {
      list.push({
        title: "Albums",
        data: results.albums.map((album) => ({ kind: "album", album })),
      });
    }
    if (results.artists.length > 0) {
      list.push({
        title: "Artists",
        data: results.artists.map((artist) => ({ kind: "artist", artist })),
      });
    }
    return list;
  }, [results]);

  // Plays the matching songs from the one tapped, then opens Now playing
  function playFrom(list: Song[], index: number) {
    playSongs(list, index);
    router.push("/now-playing");
  }

  function openAlbum(album: AlbumResult) {
    // Same album screen the Library shelf opens (Adrian's playlist/[id] handles "album:")
    router.push({
      pathname: "/playlist/[id]",
      params: { id: `album:${encodeURIComponent(album.name)}` },
    });
  }

  function renderRow({ item }: { item: Row }) {
    switch (item.kind) {
      case "song":
        return (
          <SongRow
            song={item.song}
            showAlbum
            active={current?.id === item.song.id}
            onPress={() => playFrom(results.songs, item.index)}
            accessibilityHint="Plays this song"
          />
        );
      case "album":
        return (
          <ListRow
            title={item.album.name}
            subtitle={`Album · ${item.album.artist} · ${songCount(item.album.songs.length)}`}
            leading={
              <ArtworkTile
                seed={item.album.name}
                uri={item.album.artworkUri}
                size={48}
                cornerRadius={radius.sm}
                icon="disc-outline"
              />
            }
            trailing={
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            }
            onPress={() => openAlbum(item.album)}
            accessibilityLabel={`Album ${item.album.name} by ${item.album.artist}, ${songCount(item.album.songs.length)}`}
            accessibilityHint="Opens the album"
          />
        );
      case "artist":
        return (
          <ListRow
            title={item.artist.name}
            subtitle={`Artist · ${songCount(item.artist.songs.length)}`}
            leading={
              <View style={styles.artistIcon}>
                <Ionicons name="person-outline" size={22} color={colors.textMuted} />
              </View>
            }
            trailing={
              <Ionicons name="play-circle-outline" size={24} color={colors.textMuted} />
            }
            onPress={() => playFrom(item.artist.songs, 0)}
            accessibilityLabel={`Artist ${item.artist.name}, ${songCount(item.artist.songs.length)}`}
            accessibilityHint={`Plays all songs by ${item.artist.name}`}
          />
        );
    }
  }

  function renderBody() {
    if (loading) return <LoadingState label="Loading your library" />;

    if (error) {
      return (
        <EmptyState
          icon="alert-circle-outline"
          title="Couldn't load your library"
          message={error}
          actionLabel="Try again"
          onAction={() => void refresh()}
          tone="error"
        />
      );
    }

    if (songs.length === 0) {
      return (
        <EmptyState
          icon="musical-notes-outline"
          title="No songs to search"
          message="Your library is empty right now."
        />
      );
    }

    if (!deferredQuery.trim()) {
      return (
        <EmptyState
          icon="search-outline"
          title="Find something to play"
          message="Search by song title, album or artist."
        />
      );
    }

    if (countResults(results) === 0) {
      const where =
        filter === "all" ? "" : ` in ${FILTERS.find((f) => f.value === filter)?.label}`;
      return (
        <EmptyState
          icon="sad-outline"
          title={`No results for "${deferredQuery.trim()}"${where}`}
          message={
            filter === "all"
              ? "Check the spelling or try fewer words."
              : "Check the spelling or try the All filter."
          }
          actionLabel={filter === "all" ? undefined : "Search all"}
          onAction={filter === "all" ? undefined : () => setFilter("all")}
        />
      );
    }

    return (
      <SectionList
        sections={sections}
        keyExtractor={(item) =>
          item.kind === "song"
            ? `song-${item.song.id}`
            : item.kind === "album"
              ? `album-${item.album.key}`
              : `artist-${item.artist.key}`
        }
        renderItem={renderRow}
        renderSectionHeader={({ section }) => (
          <AppText
            variant="heading"
            style={styles.sectionHeader}
            accessibilityRole="header"
          >
            {section.title}
          </AppText>
        )}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.listContent}
      />
    );
  }

  return (
    <ScreenContainer>
      <AppText variant="display" style={styles.title} accessibilityRole="header">
        Search
      </AppText>

      <View style={styles.field}>
        <Ionicons name="search" size={20} color={colors.textMuted} />
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={setQuery}
          placeholder="Songs, albums or artists"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
          cursorColor={colors.accent}
          returnKeyType="search"
          // The Search key on the keyboard closes it; results are already live as you type.
          onSubmitEditing={() => Keyboard.dismiss()}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="never"
          accessibilityLabel="Search songs, albums and artists"
          style={styles.input}
          maxFontSizeMultiplier={1.6}
        />
        {query.length > 0 && (
          <IconButton
            icon="close-circle"
            color="textMuted"
            size={20}
            accessibilityLabel="Clear search"
            onPress={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
          />
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        keyboardShouldPersistTaps="handled"
        style={styles.chipsScroll}
      >
        {FILTERS.map((f) => (
          <Chip
            key={f.value}
            label={f.label}
            selected={filter === f.value}
            onPress={() => setFilter(f.value)}
            accessibilityLabel={`Show ${f.label.toLowerCase()} results`}
          />
        ))}
      </ScrollView>

      {/* Tapping blank space closes the keyboard. The empty and error states are not
          scrollable, so keyboardDismissMode="on-drag" alone would trap it. accessible=false
          keeps this wrapper out of the screen reader. */}
      <Pressable
        style={styles.body}
        onPress={() => Keyboard.dismiss()}
        accessible={false}
      >
        {renderBody()}
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  field: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    minHeight: sizes.touchTarget,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  input: {
    ...type.body,
    flex: 1,
    color: colors.text,
    paddingVertical: spacing.sm,
  },
  chipsScroll: { flexGrow: 0 },
  chips: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    gap: spacing.sm,
  },
  body: { flex: 1 },
  sectionHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  listContent: { paddingBottom: spacing.xxl },
  artistIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
});
