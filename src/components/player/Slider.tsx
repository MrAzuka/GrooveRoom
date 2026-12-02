// src/components/player/Slider.tsx (owner: Sophia)
// A reusable slider used for song progress (seeking) and volume control with a range of 0 to 1

import { useEffect, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';

import { colors, radius, sizes } from '@/theme';

type SliderProps = {
  value: number;                   // 0 to 1
  onChange?: (v: number) => void;  // every move while dragging
  onCommit?: (v: number) => void;  // once, when the finger lifts
  disabled?: boolean;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const THUMB = 16; // Diameter of the draggable circle on the slider.

// Temporarily stores the slider value while the user is dragging.
export function Slider({ value, onChange, onCommit, disabled = false }: SliderProps) {
  const [dragValue, setDragValue] = useState<number | null>(null);
  const widthRef = useRef(1);
  const startXRef = useRef(0);
  const lastRef = useRef(0);

  // Latest callbacks for the gesture handlers, refreshed after each render
  const callbacks = useRef({ onChange, onCommit });
  useEffect(() => {
    callbacks.current = { onChange, onCommit };
  });

  // PanResponder detects when the user touches, moves their finger, and releases it
  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        startXRef.current = e.nativeEvent.locationX;
        const v = clamp(startXRef.current / widthRef.current);
        lastRef.current = v;
        setDragValue(v);
        callbacks.current.onChange?.(v);
      },

      // When the user moves their finger
      onPanResponderMove: (_e, g) => {
        const v = clamp((startXRef.current + g.dx) / widthRef.current);
        lastRef.current = v;
        setDragValue(v);
        callbacks.current.onChange?.(v);
      },

      // When the user releases their finger
      onPanResponderRelease: () => {
        callbacks.current.onCommit?.(lastRef.current);
        setDragValue(null);
      },

      // Gesture gets interrupted
      onPanResponderTerminate: () => {
        callbacks.current.onCommit?.(lastRef.current);
        setDragValue(null);
      },
    }),
  );

  // Convert the current value into a percentage for positioning the filled track and the draggable circle
  const pct = `${Math.round(clamp(dragValue ?? value) * 1000) / 10}%` as const;

  return (
    <View
      style={[styles.hit, disabled && styles.disabled]}
      onLayout={(e) => { widthRef.current = Math.max(1, e.nativeEvent.layout.width); }}
      {...(disabled ? {} : pan.panHandlers)}
    >
      <View style={styles.track} pointerEvents="none">
        <View style={[styles.fill, { width: pct }]} />
      </View>
      <View style={[styles.thumb, { left: pct }]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  hit: { height: sizes.touchTarget, justifyContent: 'center' },
  disabled: { opacity: 0.4 },
  track: { height: 4, borderRadius: radius.pill, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: colors.accent },
  thumb: {
    position: 'absolute',
    top: (sizes.touchTarget - THUMB) / 2,
    width: THUMB,
    height: THUMB,
    marginLeft: -THUMB / 2,
    borderRadius: THUMB / 2,
    backgroundColor: colors.accent,
  },
});