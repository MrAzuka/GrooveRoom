import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { colors, sizes, spacing } from "@/theme";

import { AppText } from "./AppText";

export type ListRowProps = {
  title: string;
  subtitle?: string;
  leading?: ReactNode; // e.g. cover art or an icon
  trailing?: ReactNode; // e.g. duration or an IconButton
  onPress?: () => void;
  active?: boolean; // e.g. the song that's playing now
  accessibilityLabel?: string; // defaults to "title, subtitle"
  accessibilityHint?: string;
};

export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  onPress,
  active = false,
  accessibilityLabel,
  accessibilityHint,
}: ListRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={
        accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title)
      }
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {leading}
      <View style={styles.text}>
        <AppText
          variant="body"
          color={active ? "accent" : "text"}
          numberOfLines={1}
        >
          {title}
        </AppText>
        {subtitle && (
          <AppText variant="small" color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        )}
      </View>
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: sizes.miniPlayer,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  pressed: { backgroundColor: colors.surface },
  text: { flex: 1, gap: 2 },
});
