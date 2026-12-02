// src/app/queue.tsx (owner: Sophia)
// Queue Screen that shows the song currently playing and the songs waiting to play.
// Users can remove individual songs or clear the entire upcoming queue.

import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArtworkTile } from '@/components/library';
import { formatTime } from '@/components/player';
import { AppText, EmptyState, IconButton } from '@/components/ui';
import { usePlayer, usePlayerProgress } from '@/context/PlayerContext';
import { colors, fonts, spacing } from '@/theme';
import type { Song } from '@/types';

function back() {
  if (router.canGoBack()) router.back();
  else router.navigate('/');
}

// Displays the song that is currently playing.
function CurrentRow({ song }: { song: Song }) {
  const { positionMs, durationMs } = usePlayerProgress();
  const total = durationMs || song.durationMs;
  return (
    <View style={styles.row}>
      <ArtworkTile seed={song.album} uri={song.artworkUri} size={48} />
      <View style={styles.rowText}>
        <AppText variant="bodyStrong" color="accent" numberOfLines={1}>{song.title}</AppText>
        <AppText variant="small" color="textMuted" numberOfLines={1}>{song.artist}</AppText>
      </View>
      <AppText variant="time" color="textMuted">
        {formatTime(positionMs)} / {formatTime(total)}
      </AppText>
    </View>
  );
}

// Displays one song in the upcoming queue
function UpNextRow({ song, onRemove }: { song: Song; onRemove: () => void }) {
  return (
    <View style={styles.row}>
      <ArtworkTile seed={song.album} uri={song.artworkUri} size={48} />
      <View style={styles.rowText}>
        <AppText variant="body" numberOfLines={1}>{song.title}</AppText>
        <AppText variant="small" color="textMuted" numberOfLines={1}>{song.artist}</AppText>
      </View>
      {song.durationMs > 0 && (
        <AppText variant="time" color="textMuted">{formatTime(song.durationMs)}</AppText>
      )}
      <IconButton icon="close" color="textMuted" onPress={onRemove} accessibilityLabel="Remove" />
    </View>
  );
}

export default function QueueScreen() {
  const insets = useSafeAreaInsets();
  const { current, upNext, shuffle, removeUpNext, clearUpNext } = usePlayer();
  const canClear = upNext.length > 0;

  const header = (
    <View style={styles.header}>
      <IconButton icon="chevron-back" onPress={back} accessibilityLabel="Back" />
      <AppText variant="heading" style={styles.headerTitle}>Queue</AppText>
      <Pressable
        onPress={clearUpNext}
        disabled={!canClear}
        style={({ pressed }) => [styles.clear, pressed && styles.pressed, !canClear && styles.off]}
      >
        <AppText style={styles.clearText} color={canClear ? 'accent' : 'textMuted'}>Clear</AppText>
      </Pressable>
    </View>
  );

  if (!current) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
        {header}
        <EmptyState icon="list-outline" title="Nothing playing" message="Play a song to see what comes next." />
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      {header}
      <FlatList
        data={upNext}
        keyExtractor={(song, i) => `${song.id}-${i}`} // same song can be queued twice
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + spacing.xxl }]}
        ListHeaderComponent={
          <View>
            <AppText style={styles.label} color="textMuted">NOW PLAYING</AppText>
            <CurrentRow song={current} />
            <View style={styles.nextHeader}>
              <AppText style={styles.label} color="textMuted">
                NEXT UP · {upNext.length} {upNext.length === 1 ? 'SONG' : 'SONGS'}
              </AppText>
              {shuffle && <AppText style={styles.label} color="accent">SHUFFLE ON</AppText>}
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <UpNextRow song={item} onRemove={() => removeUpNext(index)} />
        )}
        ListEmptyComponent={
          <AppText color="textMuted" style={styles.emptyText}>
            Nothing up next. Playback stops after this song.
          </AppText>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.sm },
  headerTitle: { flex: 1 },
  clear: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.md },
  clearText: { fontFamily: fonts.semibold, fontSize: 14 },
  pressed: { opacity: 0.6 },
  off: { opacity: 0.5 },
  list: { paddingHorizontal: spacing.xl },
  // Label role: Inter SemiBold 12, capitals (design p.17)
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 1 },
  nextHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: spacing.xxl, marginBottom: spacing.xs,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 64 },
  rowText: { flex: 1, minWidth: 0 },
  emptyText: { marginTop: spacing.lg },
});