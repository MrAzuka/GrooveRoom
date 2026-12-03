// src/components/player/Slider.tsx (owner: Sophia)
// A reusable slider used for song progress (seeking) and volume control with a range of 0 to 1

import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radius, sizes } from '@/theme';

type SliderProps = {
  value: number;                   // 0 to 1
  onChange?: (v: number) => void;  // every move while dragging
  onCommit?: (v: number) => void;  // once, when the finger lifts
  disabled?: boolean;
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const THUMB = 16; // Diameter of the draggable circle on the slider.

export function Slider({ value, onChange, onCommit, disabled = false }: SliderProps) {
  // Temporarily stores the slider value while the user is dragging, so the thumb
  // follows the finger instead of the value coming back from the player.
  const [dragValue, setDragValue] = useState<number | null>(null);

  const widthRef = useRef(1);  // track width, measured on layout
  const leftRef = useRef(0);   // the track's left edge in page coordinates
  const lastRef = useRef(0);   // most recent value, so release can commit it

  // Latest callbacks for the gesture handlers, refreshed after each render.
  // This indirection is not optional: SeekBar's onCommit closes over the current
  // song's duration, so a handler captured once when the slider mounted would
  // seek against whichever track happened to be playing at the time.
  const callbacks = useRef({ onChange, onCommit });
  useEffect(() => {
    callbacks.current = { onChange, onCommit };
  });

  // The gesture is wired with React Native's own responder props rather than with
  // PanResponder. PanResponder has to be built once, which means building it in a
  // useState initializer, and the React Compiler treats everything passed into
  // that initializer as running during render - so reading a ref inside those
  // handlers is reported as "Cannot access refs during render". The props below
  // are ordinary JSX event handlers, which the compiler knows run after render,
  // so the refs above are safe to touch from them. They are also the same
  // primitives PanResponder is built on, so the behaviour is unchanged.

  function report(v: number) {
    lastRef.current = v;
    setDragValue(v);
    callbacks.current.onChange?.(v);
  }

  function commit() {
    callbacks.current.onCommit?.(lastRef.current);
    setDragValue(null);
  }

  // Convert the current value into a percentage for positioning the filled track and the draggable circle
  const pct = `${Math.round(clamp(dragValue ?? value) * 1000) / 10}%` as const;

  return (
    <View
      style={[styles.hit, disabled && styles.disabled]}
      onLayout={(e) => { widthRef.current = Math.max(1, e.nativeEvent.layout.width); }}
      // Claim the gesture on a tap as well as on a drag, so tapping part way along
      // the track jumps straight there.
      onStartShouldSetResponder={() => !disabled}
      onMoveShouldSetResponder={() => !disabled}
      // Refuse to hand the gesture back once it has started, so a drag cannot be
      // stolen half way along the track by a parent that also wants to scroll.
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        // pageX minus locationX is the track's left edge on screen. Move events
        // are measured in page coordinates, so the edge is recorded once here and
        // the rest of the drag is measured against it - that keeps working when
        // the finger travels outside the track, where clamp() pins it to an end.
        leftRef.current = e.nativeEvent.pageX - e.nativeEvent.locationX;
        report(clamp(e.nativeEvent.locationX / widthRef.current));
      }}
      onResponderMove={(e) => {
        report(clamp((e.nativeEvent.pageX - leftRef.current) / widthRef.current));
      }}
      onResponderRelease={commit}
      // Fires when something interrupts the drag, such as an incoming call. The
      // value is committed either way, so the slider never sticks mid-drag.
      onResponderTerminate={commit}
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
