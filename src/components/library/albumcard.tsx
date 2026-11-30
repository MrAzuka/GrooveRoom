// src/components/library/AlbumCard.tsx (owner: Adrian)
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/ui";
import { radius, spacing } from "@/theme";

import { ArtworkTile } from "./artworktile";

export const ALBUM_CARD_WIDTH = 132;

export type AlbumCardProps = {
  album: string;
  artist: string;
  artworkUri?: string;
  songCount: number;
  onPress: () => void;
};

export function AlbumCard({
  album,
  artist,
  artworkUri,
  songCount,
  onPress,
}: AlbumCardProps) {
  const trackLabel = songCount === 1 ? "1 song" : `${songCount} songs`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${album}, by ${artist}, ${trackLabel}`}
      accessibilityHint="Opens album track list"
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <ArtworkTile
        seed={album}
        uri={artworkUri}
        size={ALBUM_CARD_WIDTH}
        cornerRadius={radius.md}
        icon="disc-outline"
      />
      <View style={styles.meta}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {album}
        </AppText>
        <AppText variant="small" color="textMuted" numberOfLines={1}>
          {artist}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: ALBUM_CARD_WIDTH,
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.75,
  },
  meta: {
    gap: 2,
  },
});
