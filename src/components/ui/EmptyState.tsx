import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";

import { colors, spacing } from "@/theme";

import { AppText } from "./AppText";
import { Button } from "./Button";
import type { IoniconName } from "./types";

export type EmptyStateProps = {
  icon: IoniconName;
  title: string;
  message?: string;
  actionLabel?: string; // e.g. "Try again", "Add songs"
  onAction?: () => void;
  tone?: "default" | "error";
};

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  tone = "default",
}: EmptyStateProps) {
  const isError = tone === "error";

  return (
    <View style={styles.container}>
      {/* Title and message are read as one item; errors are announced as alerts */}
      <View
        style={styles.text}
        accessible
        accessibilityRole={isError ? "alert" : "text"}
        accessibilityLabel={message ? `${title}. ${message}` : title}
      >
        <Ionicons
          name={icon}
          size={48}
          color={isError ? colors.danger : colors.textMuted}
        />
        <AppText variant="heading" style={styles.center}>
          {title}
        </AppText>
        {message && (
          <AppText variant="small" color="textMuted" style={styles.center}>
            {message}
          </AppText>
        )}
      </View>
      {actionLabel && onAction && (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant={isError ? "secondary" : "primary"}
          style={styles.action}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xxl,
  },
  text: { alignItems: "center", gap: spacing.sm },
  center: { textAlign: "center" },
  action: { marginTop: spacing.lg },
});
