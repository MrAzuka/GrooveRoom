// src/components/library/SongRow.tsx (owner: Adrian)
import type { ReactNode } from "react";

import { AppText, ListRow } from "@/components/ui";
import { radius } from "@/theme";
import type { Song } from "@/types";

import { ArtworkTile } from "./artworktile";

export function formatDuration(durationMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatTotalDuration(totalMs: number): string {
  const totalMinutes = Math.max(0, Math.round(totalMs / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} hr`;
  return `${hours} hr ${minutes} min`;
}

export type SongRowProps = {
  song: Song;
  showAlbum?: boolean;
  active?: boolean;
  onPress?: () => void;
  trailing?: ReactNode;
  accessibilityHint?: string;
};

export function SongRow({
  song,
  showAlbum = false,
  active = false,
  onPress,
  trailing,
  accessibilityHint,
}: SongRowProps) {
  const subtitle = showAlbum ? `${song.artist} · ${song.album}` : song.artist;
  const duration = formatDuration(song.durationMs);

  return (
    <ListRow
      title={song.title}
      subtitle={subtitle}
      active={active}
      onPress={onPress}
      accessibilityLabel={`${song.title}, ${song.artist}, ${duration}`}
      accessibilityHint={accessibilityHint}
      leading={
        <ArtworkTile
          seed={song.album}
          uri={song.artworkUri}
          size={48}
          cornerRadius={radius.sm}
        />
      }
      trailing={
        trailing ?? (
          <AppText variant="time" color="textMuted">
            {duration}
          </AppText>
        )
      }
    />
  );
}
