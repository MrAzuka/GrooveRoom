import type { ReactNode } from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

import { colors } from "@/theme";

export type ScreenContainerProps = {
  children: ReactNode;
  edges?: Edge[]; // default ['top']
  style?: StyleProp<ViewStyle>;
};

export function ScreenContainer({
  children,
  edges = ["top"],
  style,
}: ScreenContainerProps) {
  return (
    <SafeAreaView edges={edges} style={[styles.container, style]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
});
