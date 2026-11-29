import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { colors, radius, sizes, spacing, type ColorRole } from "@/theme";

import { AppText } from "./AppText";
import type { IoniconName } from "./types";

export type ButtonVariant = "primary" | "secondary" | "danger";

export type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IoniconName; // shown before the title
  loading?: boolean; // shows a spinner and blocks presses
  disabled?: boolean;
  accessibilityLabel?: string; // defaults to the title
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

const VARIANTS: Record<
  ButtonVariant,
  { bg: ColorRole | null; fg: ColorRole; border: ColorRole | null }
> = {
  primary: { bg: "accent", fg: "onAccent", border: null },
  secondary: { bg: null, fg: "text", border: "border" },
  danger: { bg: null, fg: "danger", border: "danger" },
};

export function Button({
  title,
  onPress,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const v = VARIANTS[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: v.bg ? colors[v.bg] : "transparent",
          borderColor: v.border ? colors[v.border] : "transparent",
        },
        pressed && styles.pressed,
        inactive && styles.inactive,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors[v.fg]} />
      ) : (
        <View style={styles.content}>
          {icon && <Ionicons name={icon} size={20} color={colors[v.fg]} />}
          <AppText variant="button" color={v.fg} numberOfLines={1}>
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  pressed: { opacity: 0.75 },
  inactive: { opacity: 0.45 },
});
