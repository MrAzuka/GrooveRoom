// src/app/credits.tsx (owner: Ebube)
// Music credits.
//
// This screen is not decoration, it is a condition of using the music. Jamendo's API
// terms require an app to credit the artists as the creators, to credit Jamendo, and to
// give "a direct backlink from each Content in the Application to the relevant Content's
// page on the JAMENDO Platform". Tapping a row opens that page.
//
// It is also how GrooveRoom answers course rule 3 (only music we have the rights to):
// every track states the Creative Commons licence it ships under, read from the API
// rather than typed in by hand, so the list cannot drift away from what is playing.

import { router } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, Linking, StyleSheet, View } from "react-native";

import {
  AppText,
  EmptyState,
  IconButton,
  ListRow,
  LoadingState,
  ScreenContainer,
} from "@/components/ui";
import { useLibrary } from "@/context/LibraryContext";
import { loadTrackCredits } from "@/services/medialibrary";
import { colors, spacing } from "@/theme";
import type { TrackCredit } from "@/types";

const JAMENDO_HOME = "https://www.jamendo.com";

/** A credit joined to the song it belongs to, so the row can show a real title. */
type CreditRow = {
  credit: TrackCredit;
  title: string;
  artist: string;
};

export default function CreditsScreen() {
  const { songs } = useLibrary();
  const [credits, setCredits] = useState<TrackCredit[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Resolves from the catalogue already cached for this session, so opening this
    // screen does not cost another API call.
    let alive = true;
    loadTrackCredits()
      .then((loaded) => {
        if (alive) setCredits(loaded);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Join each credit to its song. A credit with no matching song is dropped rather than
  // shown as "Unknown", because a credit nobody can trace back to a track is useless.
  const rows: CreditRow[] = (credits ?? []).flatMap((credit) => {
    const song = songs.find((s) => s.id === credit.songId);
    return song
      ? [{ credit, title: song.title, artist: song.artist }]
      : [];
  });

  function openSource(url: string) {
    if (url) void Linking.openURL(url);
  }

  function renderBody() {
    if (failed) {
      return (
        <EmptyState
          icon="alert-circle-outline"
          title="Couldn't load credits"
          message="The music service could not be reached."
          tone="error"
        />
      );
    }

    if (credits === null) {
      return <LoadingState label="Loading credits" />;
    }

    if (rows.length === 0) {
      return (
        <EmptyState
          icon="document-text-outline"
          title="No credits yet"
          message="Credits appear once the music library has loaded."
        />
      );
    }

    return (
      <FlatList
        data={rows}
        keyExtractor={(row) => row.credit.songId}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <AppText variant="small" color="textMuted" style={styles.intro}>
            Every track below is streamed from Jamendo under the Creative Commons licence
            shown. Tap a track to open its page on Jamendo, where you can see the artist
            and the full licence terms.
          </AppText>
        }
        renderItem={({ item }) => (
          <ListRow
            title={item.title}
            subtitle={`${item.artist} · ${item.credit.licence}`}
            onPress={
              item.credit.source
                ? () => openSource(item.credit.source)
                : undefined
            }
            accessibilityLabel={`${item.title} by ${item.artist}, licensed ${item.credit.licence}`}
            accessibilityHint={
              item.credit.source ? "Opens this track's page on Jamendo" : undefined
            }
            trailing={
              item.credit.source ? (
                <IconButton
                  icon="open-outline"
                  size={18}
                  color="textMuted"
                  accessibilityLabel={`Open ${item.title} on Jamendo`}
                  onPress={() => openSource(item.credit.source)}
                />
              ) : undefined
            }
          />
        )}
        ListFooterComponent={
          <View style={styles.footer}>
            {/* Crediting Jamendo itself, separate from the per-track artist credits. */}
            <AppText variant="small" color="textMuted">
              Music provided by Jamendo.
            </AppText>
            <IconButton
              icon="open-outline"
              size={18}
              color="accent"
              accessibilityLabel="Open jamendo.com"
              onPress={() => openSource(JAMENDO_HOME)}
            />
          </View>
        }
      />
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <IconButton
          icon="chevron-back"
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        />
        <AppText variant="title" style={styles.headerTitle} numberOfLines={1}>
          Credits
        </AppText>
      </View>
      <View style={styles.body}>{renderBody()}</View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  headerTitle: { flex: 1 },
  body: { flex: 1 },
  list: { paddingBottom: spacing.xxl },
  intro: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.lg,
  },
});
