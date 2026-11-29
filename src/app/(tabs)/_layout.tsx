// src/app/(tabs)/_layout.tsx (David)
// Bottom tab bar with the four tabs from the design, and the mini player slot above it.
import { Ionicons } from '@expo/vector-icons';
import { BottomTabBar, Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IoniconName } from '@/components/ui';
import { colors, fonts, sizes } from '@/theme';

// Outline when inactive, filled when active (design standard)
function tabIcon(outline: IoniconName, filled: IoniconName) {
  function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return <Ionicons name={focused ? filled : outline} size={sizes.icon} color={color} />;
  }
  return TabIcon;
}

// Where Sophia's <MiniPlayer /> (64 tall) goes. It sits above the tab bar on every tab.
// TODO(David): render <MiniPlayer /> here once Sophia's src/components/player/MiniPlayer.tsx
// is merged; it shows itself only while usePlayer().current is set.
function MiniPlayerSlot() {
  return null;
}

// Mini player stacked on top of the standard tab bar, so screens end above both
function TabBarWithMiniPlayer(props: BottomTabBarProps) {
  return (
    <View style={{ backgroundColor: colors.tabBar }}>
      <MiniPlayerSlot />
      <BottomTabBar {...props} />
    </View>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      // Android back on a tab goes to Library, then leaves the app
      backBehavior="firstRoute"
      tabBar={(props) => <TabBarWithMiniPlayer {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          // 68 tall plus the phone's bottom inset (home indicator / gesture bar)
          height: sizes.tabBar + insets.bottom,
        },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 13 },
        tabBarHideOnKeyboard: true,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Library',
          tabBarIcon: tabIcon('library-outline', 'library'),
          tabBarAccessibilityLabel: 'Library',
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: tabIcon('search-outline', 'search'),
          tabBarAccessibilityLabel: 'Search',
        }}
      />
      <Tabs.Screen
        name="for-you"
        options={{
          title: 'For you',
          tabBarIcon: tabIcon('sparkles-outline', 'sparkles'),
          tabBarAccessibilityLabel: 'For you',
        }}
      />
      <Tabs.Screen
        name="playlists"
        options={{
          title: 'Playlists',
          tabBarIcon: tabIcon('list-outline', 'list'),
          tabBarAccessibilityLabel: 'Playlists',
        }}
      />
    </Tabs>
  );
}
