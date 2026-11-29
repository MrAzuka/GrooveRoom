// src/app/(tabs)/for-you.tsx — For you tab (owner: Ebube)
// Placeholder from David's tab layout so the tab exists. Ebube replaces this with suggestions.
import { StyleSheet } from 'react-native';

import { AppText, EmptyState, ScreenContainer } from '@/components/ui';
import { spacing } from '@/theme';

export default function ForYouScreen() {
  return (
    <ScreenContainer>
      <AppText variant="display" style={styles.title}>
        For you
      </AppText>
      <EmptyState
        icon="sparkles-outline"
        title="Suggestions are coming"
        message="Play a few songs and we'll suggest more you might like."
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
});
