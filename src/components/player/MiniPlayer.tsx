// src/components/player/MiniPlayer.tsx (owner: Sophia)
// The bar above the tab bar on every tab (like the mini music player at the bottom of the screen). Hidden until a song is loaded.

import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ArtworkTile } from '@/components/library';
import { AppText, IconButton } from '@/components/ui';
import { usePlayer, usePlayerProgress } from '@/context/PlayerContext';
import { colors, radius, sizes, spacing } from '@/theme';

function ProgressLine() {
  const { positionMs, durationMs } = usePlayerProgress();
  const pct = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0; //calculating the percentage of the song that's played
  return (
    <View style={styles.track} pointerEvents="none">
      <View
        style={[
          styles.fill,
          { width: `${Math.round(pct * 100)}%` as const } // so ts treats it as unchanging
        ]}
      />
    </View>
  );
}

export function MiniPlayer() {
  const { current, isPlaying, togglePlay } = usePlayer();
  if (!current) return null;

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => router.push('/now-playing')}
        accessibilityRole="button"
        accessibilityLabel={`Now playing: ${current.title} by ${current.artist}`}
        accessibilityHint="Opens the player"
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        <ArtworkTile seed={current.album} uri={current.artworkUri} size={44} cornerRadius={radius.sm} />

        <View style={styles.text}>
          <AppText variant="bodyStrong" numberOfLines={1}>{current.title}</AppText>
          <AppText variant="small" color="textMuted" numberOfLines={1}>{current.artist}</AppText>
        </View>

        <IconButton
          icon={isPlaying ? 'pause' : 'play'}
          onPress={togglePlay}
          accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
        />

        <ProgressLine />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  card: {
    height: sizes.miniPlayer,               // 64, design standard
    borderRadius: radius.lg,                // 16, design standard
    backgroundColor: colors.surfaceRaised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: spacing.sm + spacing.xs,   // 12
    paddingRight: spacing.xs,
    overflow: 'hidden',                     // clips the progress line to the corners
  },
  pressed: { opacity: 0.85 },
  text: { flex: 1, minWidth: 0 },           
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    backgroundColor: colors.border,
  },
  fill: { height: 2, backgroundColor: colors.accent },
});