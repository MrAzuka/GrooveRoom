import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

import { colors, radius, sizes, spacing } from "@/theme";

import { AppText } from "./AppText";
import type { IoniconName } from "./types";

export type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: IoniconName;
  accessibilityLabel?: string; // defaults to the label
};

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  accessibilityLabel,
}: ChipProps) {
  const fg = selected ? "onAccent" : "text";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      style={styles.hitArea}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.pill,
            selected ? styles.selected : styles.unselected,
            pressed && styles.pressed,
          ]}
        >
          {icon && <Ionicons name={icon} size={16} color={colors[fg]} />}
          <AppText variant="button" color={fg} numberOfLines={1}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hitArea: { minHeight: sizes.touchTarget, justifyContent: "center" },
  pill: {
    height: 36,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  unselected: { backgroundColor: colors.surface, borderColor: colors.border },
  pressed: { opacity: 0.75 },
});
