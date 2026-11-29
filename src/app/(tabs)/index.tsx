// src/app/(tabs)/index.tsx — Library tab (owner: Adrian)
// Placeholder from David's tab layout so the tab exists. Adrian replaces this with the
// albums shelf and songs list. The account icon links to Ebube's sign-in screen.
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText, EmptyState, IconButton, ScreenContainer } from '@/components/ui';
import { spacing } from '@/theme';

export default function LibraryScreen() {
  return (
    <ScreenContainer>
      <View style={styles.header}>
        <AppText variant="display">Library</AppText>
        <IconButton
          icon="person-circle-outline"
          size={28}
          accessibilityLabel="Account"
          accessibilityHint="Sign in or create an account"
          onPress={() => router.push('/sign-in')}
        />
      </View>
      <EmptyState
        icon="albums-outline"
        title="Library is coming"
        message="Albums, songs and artists will show here."
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    paddingTop: spacing.sm,
  },
});
