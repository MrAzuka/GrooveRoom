// src/components/player/VolumeSlider.tsx (owner: Sophia)
// Displays a slider that lets the user control the app's playback volume (0-1)

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { usePlayer } from '@/context/PlayerContext';
import { colors, spacing } from '@/theme';

import { Slider } from './Slider';

export function VolumeSlider() {
  const { volume, setVolume } = usePlayer();

  return (
    <View style={styles.row}>
      <Ionicons name="volume-low" size={20} color={colors.textMuted} />
      <View style={styles.slider}>
        <Slider value={volume} onChange={setVolume} onCommit={setVolume} />
      </View>
      <Ionicons name="volume-high" size={20} color={colors.textMuted} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  slider: { flex: 1 },
});