// src/app/now-playing.tsx (owner: Sophia)
// Placeholder so the mini player has somewhere to go. (I'll implement the full turntable screen later)

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, IconButton } from '@/components/ui';
import { usePlayer } from '@/context/PlayerContext';
import { colors, spacing } from '@/theme';

export default function NowPlayingScreen() {
  const { current, isPlaying, togglePlay } = usePlayer();

  return (
    <View style={styles.root}>
      <IconButton icon="chevron-down" onPress={() => router.back()} accessibilityLabel="Close player" />
      <View style={styles.body}>
        <AppText variant="title">{current?.title ?? 'Nothing playing'}</AppText>
        <AppText color="textMuted">{current?.artist ?? ''}</AppText>
        {current && (
          <IconButton
            icon={isPlaying ? 'pause' : 'play'}
            filled
            size={32}
            onPress={togglePlay}
            accessibilityLabel={isPlaying ? 'Pause' : 'Play'}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xxl },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
});