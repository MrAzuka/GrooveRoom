// src/components/player/Turntable.tsx (owner: Sophia)
// Displays the record player which spins while music is playing and the tone arm moves onto the record
// The record spins at 33 and 1/3rd RPM (rotations per minute)

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';

import { colors, radius } from '@/theme';

const ROTATION_MS = 1800; // one turn at 33 and 1/3rd RPM 
const ARM_ON_DEG = 28;    // how far the arm swings onto the record

export function Turntable({ width, playing }: { width: number; playing: boolean }) {
  const spin = useSharedValue(0);
  // 0 is lifted off the record, 1 is on the record
  const arm = useSharedValue(0);

  useEffect(() => {
    if (playing) {
      const from = spin.get() % 360; // resume from where it stopped
      spin.set(from);
      // withRepeat repeats the animation forever (-1)
      // Easing.linear keeps the record spinning at a constant speed
      spin.set(withRepeat(withTiming(from + 360, { duration: ROTATION_MS, easing: Easing.linear }), -1));
    } else {
      cancelAnimation(spin); // record stays where it stopped
    }
    arm.set(withTiming(playing ? 1 : 0, { duration: 400 }));
  }, [playing, spin, arm]);

  const recordStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.get()}deg` }] }));

  // Creates the animated rotation style for the tone arm and multiplies it's animation progress by 28 degrees
  const armStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${arm.get() * ARM_ON_DEG}deg` }] }));

  const height = Math.round(width * 0.86);
  const record = Math.round(width * 0.74);
  const label = Math.round(record * 0.34);
  const armLength = Math.round(record * 0.6);

  return (
    <View style={[styles.card, { width, height }]}>
      {/* RECORD */}
      {/* Animated.View allows the record to rotate using recordStyle */}
      <Animated.View
        style={[
          styles.record,
          { width: record, height: record, borderRadius: record / 2, top: (height - record) / 2 },
          recordStyle,
        ]}
      >
        {/* Decorative circles representing the grooves on the vinyl record. */}
        <View style={[styles.groove, { width: record * 0.82, height: record * 0.82, borderRadius: record }]} />
        <View style={[styles.groove, { width: record * 0.64, height: record * 0.64, borderRadius: record }]} />
        {/* Light stripe so the spin is visible */}
        <View style={[styles.sheen, { width: record * 0.42, left: record / 2 }]} />
        {/* The coloured circle in the middle of the record. */}
        <View style={[styles.label, { width: label, height: label, borderRadius: label / 2 }]}>
          {/* Small circle in the centre of the record, representing the spindle. */}
          <View style={styles.spindle} />
        </View>
      </Animated.View>

      {/* TONE ARM */}
      {/* The small circle where the tone arm is attached. */}
      <View style={styles.pivot} />
      {/* Animated tone arm that moves onto and off the record. */}
      <Animated.View style={[styles.arm, { height: armLength }, armStyle]}>
        {/* The head at the end of the tone arm. */}
        <View style={styles.head} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignSelf: 'center', borderRadius: radius.xl, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  record: {
    position: 'absolute', left: 16,
    backgroundColor: colors.tabBar,
    borderWidth: 4, borderColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  groove: { position: 'absolute', borderWidth: 1, borderColor: colors.border },
  sheen: { position: 'absolute', top: '50%', height: 2, backgroundColor: colors.border },
  label: { backgroundColor: colors.recordLabel, alignItems: 'center', justifyContent: 'center' },
  spindle: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.background },
  pivot: { position: 'absolute', top: 16, right: 18, width: 18, height: 18, borderRadius: 9, backgroundColor: colors.border },
  arm: {
    position: 'absolute', top: 24, right: 24,
    width: 6, borderRadius: 3,
    backgroundColor: colors.textMuted,
    transformOrigin: 'top', // pivots from its top end
  },
  head: { position: 'absolute', bottom: -4, left: -5, width: 16, height: 22, borderRadius: 3, backgroundColor: colors.text },
});