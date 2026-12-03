// Root stack: loads the fonts, wraps the app in the shared providers, and declares how each
// stacked screen is presented. Expo Router already adds the SafeAreaProvider.
import { useFonts } from "expo-font";
import { DarkTheme, Stack, ThemeProvider, type Theme } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { AuthProvider } from "@/context/AuthContext";
import { LibraryProvider } from "@/context/LibraryContext";
import { PlayerProvider } from "@/context/PlayerContext";
import { colors, fontAssets, fonts } from "@/theme";

// Keep the splash screen up until the fonts are ready
SplashScreen.preventAutoHideAsync();

// React Navigation theme built from our colour roles, so headers, cards and
// screen transitions never flash white
const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.tabBar,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  // If a font fails to load, start anyway with the system font rather than hang on the splash
  const ready = fontsLoaded || fontError != null;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <ThemeProvider value={navigationTheme}>
        {/* Order matters: the player calls logPlay() from the library */}
        <AuthProvider>
          <LibraryProvider>
            <PlayerProvider>
              <StatusBar style="light" />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: colors.background },
                  headerStyle: { backgroundColor: colors.background },
                  headerTintColor: colors.text,
                  headerTitleStyle: { fontFamily: fonts.title },
                  headerShadowVisible: false,
                }}
              >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                  name="sign-in"
                  options={{
                    presentation: "modal",
                    headerShown: true,
                    title: "Account",
                  }}
                />
                {/* Opened from the mini player; slides up over the tabs */}
                <Stack.Screen
                  name="now-playing"
                  options={{
                    presentation: "fullScreenModal",
                    animation: "slide_from_bottom",
                  }}
                />
                {/* Playlist detail draws its own back button */}
                {/* Attribution required by Jamendo's API terms and course rule 3 */}
                <Stack.Screen name="credits" />
                <Stack.Screen name="playlist/[id]" />
              </Stack>
            </PlayerProvider>
          </LibraryProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
});
