// src/app/queue.tsx (owner: Sophia). Placeholder; full screen in Section 6.

import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, IconButton } from '@/components/ui';
import { usePlayer } from '@/context/PlayerContext';
import { colors, spacing } from '@/theme';

export default function QueueScreen() {
  const insets = useSafeAreaInsets();
  const { upNext } = usePlayer();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + spacing.sm, paddingHorizontal: spacing.xl }}>
      <IconButton icon="chevron-back" onPress={() => router.back()} accessibilityLabel="Back" />
      <AppText variant="title">Queue</AppText>
      <AppText color="textMuted">{upNext.length} songs up next</AppText>
    </View>
  );
}