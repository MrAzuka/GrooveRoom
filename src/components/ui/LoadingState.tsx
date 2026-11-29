import { ActivityIndicator, StyleSheet, View } from "react-native";

import { colors, spacing } from "@/theme";

import { AppText } from "./AppText";

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
    >
      <ActivityIndicator size="large" color={colors.accent} />
      <AppText variant="small" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
});
