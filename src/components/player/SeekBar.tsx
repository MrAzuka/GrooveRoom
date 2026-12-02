// src/components/player/SeekBar.tsx (owner: Sophia)
// Displays song's progress and lets the user jump to a different part of the song.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { usePlayer, usePlayerProgress } from '@/context/PlayerContext';

import { Slider } from './Slider';
import { formatTime } from './time';

export function SeekBar() {
  const { current, seekTo } = usePlayer();
  const { positionMs, durationMs } = usePlayerProgress();
  const [dragMs, setDragMs] = useState<number | null>(null);

  const total = durationMs || current?.durationMs || 0; // real length once loaded
  const shownMs = dragMs ?? positionMs;

  return (
    <View>
      <Slider
        value={total > 0 ? shownMs / total : 0}
        disabled={!current || total === 0}
        onChange={(v) => setDragMs(v * total)}
        onCommit={(v) => { seekTo(Math.round(v * total)); setDragMs(null); }}
      />
      <View style={styles.times}>
        <AppText variant="time" color="textMuted">{formatTime(shownMs)}</AppText>
        <AppText variant="time" color="textMuted">{formatTime(total)}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -6 },
});