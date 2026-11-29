import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { colors, radius, sizes, type ColorRole } from "@/theme";

import type { IoniconName } from "./types";

export type IconButtonProps = {
  icon: IoniconName; // e.g. 'heart-outline'
  activeIcon?: IoniconName; // e.g. 'heart'
  active?: boolean;
  onPress: () => void;
  accessibilityLabel: string; // required
  accessibilityHint?: string;
  filled?: boolean; // accent circle with a dark icon, for the main action (Play)
  color?: ColorRole; // icon colour when not filled; default 'text', or 'accent' when active
  size?: number; // icon size, default 24
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  icon,
  activeIcon,
  active = false,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  filled = false,
  color,
  size = sizes.icon,
  disabled = false,
  style,
}: IconButtonProps) {
  const glyph = active && activeIcon ? activeIcon : icon;
  const iconColor = filled
    ? colors.onAccent
    : colors[color ?? (active ? "accent" : "text")];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      // Toggle buttons (with an activeIcon) report on/off to screen readers
      accessibilityState={{
        disabled,
        selected: activeIcon ? active : undefined,
      }}
      style={({ pressed }) => [
        styles.base,
        filled && styles.filled,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Ionicons name={glyph} size={size} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: sizes.touchTarget,
    minHeight: sizes.touchTarget,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  filled: { backgroundColor: colors.accent },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
});
