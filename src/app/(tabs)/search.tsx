// src/app/(tabs)/search.tsx — Search tab (owner: David)
// Placeholder until Step 7 builds the search field, filter chips and results.
import { StyleSheet } from 'react-native';

import { AppText, EmptyState, ScreenContainer } from '@/components/ui';
import { spacing } from '@/theme';

export default function SearchScreen() {
  return (
    <ScreenContainer>
      <AppText variant="display" style={styles.title}>
        Search
      </AppText>
      <EmptyState
        icon="search-outline"
        title="Search is coming"
        message="Find songs, albums and artists."
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
});
