// src/components/player/Controls.tsx (owner: Sophia)
// Displays the music controls: Shuffle 48,  Previous 56, Play/Pause 72,  Next 56, and Repeat 48 (design standards p.18)

import { StyleSheet, View } from 'react-native';

import { AppText, IconButton } from '@/components/ui';
import { usePlayer } from '@/context/PlayerContext';
import { colors, spacing } from '@/theme';

export function Controls() {
  const {
    current, isPlaying, togglePlay, next, previous,
    shuffle, toggleShuffle, repeat, cycleRepeat,
  } = usePlayer();
  const off = !current;

  return (
    <View style={styles.row}>
      <IconButton icon="shuffle" activeIcon="shuffle" active={shuffle}
        onPress={toggleShuffle} disabled={off} accessibilityLabel="Shuffle" />
      <IconButton icon="play-skip-back" size={28} style={styles.skip}
        onPress={previous} disabled={off} accessibilityLabel="Previous" />
      <IconButton icon={isPlaying ? 'pause' : 'play'} filled size={34} style={styles.play}
        onPress={togglePlay} disabled={off} accessibilityLabel={isPlaying ? 'Pause' : 'Play'} />
      <IconButton icon="play-skip-forward" size={28} style={styles.skip}
        onPress={next} disabled={off} accessibilityLabel="Next" />
      <View>
        <IconButton icon="repeat" activeIcon="repeat" active={repeat !== 'off'}
          onPress={cycleRepeat} disabled={off} accessibilityLabel="Repeat" />
        {/* "1" badge tells repeat-one apart from repeat-all */}
        {repeat === 'one' && (
          <View style={styles.badge} pointerEvents="none">
            <AppText color="onAccent" style={styles.badgeText}>1</AppText>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm },
  skip: { width: 56, height: 56 },
  play: { width: 72, height: 72 },
  badge: {
    position: 'absolute', top: 8, right: 6,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: colors.accent,
  },
  badgeText: { fontSize: 10, lineHeight: 14, textAlign: 'center' },
});