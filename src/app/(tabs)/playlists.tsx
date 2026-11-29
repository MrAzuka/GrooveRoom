// src/app/(tabs)/playlists.tsx — Playlists tab (owner: Adrian)
// Placeholder from David's tab layout so the tab exists. Adrian replaces this with the
// playlists list and the New playlist dialog.
import { StyleSheet } from 'react-native';

import { AppText, EmptyState, ScreenContainer } from '@/components/ui';
import { spacing } from '@/theme';

export default function PlaylistsScreen() {
  return (
    <ScreenContainer>
      <AppText variant="display" style={styles.title}>
        Playlists
      </AppText>
      <EmptyState
        icon="list-outline"
        title="Playlists are coming"
        message="Make a playlist and it will show here."
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
});
