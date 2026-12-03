// src/app/now-playing.tsx (owner: Sophia)
// Displays the current song, turntable animation, playback controls, song progress, volume slider, and favourite button
// Can be opened from a song, a Play button, or the MiniPlayer

import { router } from 'expo-router';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Controls, SeekBar, Turntable, useFavourites, VolumeSlider } from '@/components/player';
import { AppText, EmptyState, IconButton } from '@/components/ui';
import { usePlayer } from '@/context/PlayerContext';
import { colors, fonts, spacing } from '@/theme';

const SIDE = spacing.xxl; // 24 side padding on Now playing (design p.18)

// Closes the now playing screen
function close() {
  if (router.canGoBack()) router.back();
  else router.navigate('/'); // opened from a link with nothing underneath
}

function Header() {
  return (
    <View style={styles.header}>
      <IconButton icon="chevron-down" onPress={close} accessibilityLabel="Close" />
      <AppText style={styles.label} color="textMuted">NOW PLAYING</AppText>
      <IconButton icon="list" onPress={() => router.push('/queue')} accessibilityLabel="Queue" />
    </View>
  );
}

export default function NowPlayingScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { current, isPlaying, error, clearError } = usePlayer();
  const { isFavourite, toggle } = useFavourites();
  const cardWidth = Math.min(width - SIDE * 2, 420);

  if (!current) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
        <Header />
        <EmptyState
          icon="musical-notes-outline"
          title="Nothing playing"
          message="Pick a song in Library or Search to start listening."
          actionLabel="Go to Library"
          onAction={() => router.navigate('/')}
        />
      </View>
    );
  }

  const fav = isFavourite(current.id);

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <Header />

      {/* Playback failures used to be silent: PlayerContext set `error` and nothing ever
          read it, so a track that would not load looked like a frozen screen. Streaming
          makes that common (dead link, no signal), so the reason is shown here and
          cleared by the user or by the next song that plays. */}
      {error ? (
        <View style={styles.errorBanner}>
          <AppText color="danger" style={styles.errorText}>
            {error}
          </AppText>
          <IconButton
            icon="close"
            size={18}
            color="danger"
            accessibilityLabel="Dismiss error"
            onPress={clearError}
          />
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        <Turntable width={cardWidth} playing={isPlaying} />

        <View style={styles.titleRow}>
          <View style={styles.titleText}>
            <AppText variant="title" style={styles.songTitle} numberOfLines={2}>{current.title}</AppText>
            <AppText color="textMuted" numberOfLines={1}>{current.artist} · {current.album}</AppText>
          </View>
          <IconButton
            icon="heart-outline"
            activeIcon="heart"
            active={fav}
            color={fav ? 'recordLabel' : 'text'}
            onPress={() => toggle(current.id)}
            accessibilityLabel="Favourite"
          />
        </View>

        <SeekBar />
        <Controls />
        <VolumeSlider />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginHorizontal: SIDE,
    marginBottom: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.surface,
  },
  errorText: { flex: 1 },
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.sm },
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 1 }, // Label role (p.17)
  content: { paddingHorizontal: SIDE, paddingTop: spacing.lg, gap: spacing.xl },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  titleText: { flex: 1, minWidth: 0, gap: spacing.xs },
  songTitle: { fontSize: 24, lineHeight: 30 }, // Song name role is 24 (p.17)
});