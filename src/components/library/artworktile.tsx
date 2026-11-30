// src/components/library/ArtworkTile.tsx (owner: Adrian)
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import type { IoniconName } from "@/components/ui";
import { colors, radius } from "@/theme";

export type ArtworkTileProps = {
  seed: string; // album or playlist name for a consistent placeholder tone
  uri?: string;
  size: number;
  cornerRadius?: number;
  icon?: IoniconName;
};

// Placeholder tones built from the shared theme colour roles
const PLACEHOLDER_TONES = [
  colors.recordLabel,
  colors.accent,
  colors.success,
  colors.warning,
  colors.surfaceRaised,
] as const;

function pickTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return PLACEHOLDER_TONES[hash % PLACEHOLDER_TONES.length];
}

export function ArtworkTile({
  seed,
  uri,
  size,
  cornerRadius = radius.sm,
  icon = "musical-notes-outline",
}: ArtworkTileProps) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        contentFit="cover"
        style={{ width: size, height: size, borderRadius: cornerRadius }}
        accessibilityIgnoresInvertColors
      />
    );
  }

  const tone = pickTone(seed);
  const iconSize = Math.max(18, Math.round(size * 0.34));

  return (
    <View
      style={[
        styles.placeholder,
        {
          width: size,
          height: size,
          borderRadius: cornerRadius,
          backgroundColor: colors.surfaceRaised,
        },
      ]}
    >
      {/* Subtle tinted inner sleeve using theme colour roles */}
      <View
        style={[
          styles.tint,
          {
            borderRadius: cornerRadius,
            backgroundColor: tone,
          },
        ]}
      />
      <Ionicons
        name={icon}
        size={iconSize}
        color={colors.text}
        style={styles.icon}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  tint: {
    ...StyleSheet.absoluteFill,
    opacity: 0.28,
  },
  icon: {
    opacity: 0.9,
  },
});
