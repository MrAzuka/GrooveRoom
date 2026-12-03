# SIDE A — Architecture

> **Status:** v2 — reconciled with the code as built · **Last updated:** 2026-12-03
> **Architecture A:** Sophia Perez — framework, dependencies, target devices, navigation, repo setup, Playback epic
> _Factual corrections to Part A were made on 2026-12-03 by Ebube Okutalukwe and are listed in the change log (Section 7). The decisions and reasoning are unchanged ._
> **Architecture B:** Ebube Okutalukwe — hardware, database, authentication (Section 5, written 2026-12-03)
> Any change to a decision goes through a pull request, and the record is updated with the reason (Team Charter, Decision-making).

SIDE A (shipped as **GrooveRoom**) is a free, ad-free music player for Android and iOS, with a turntable-style player, a "record shelf" library, and four tabs (Library, Search, For you, Playlists). Listeners browse a catalogue, build playlists, play music (including with the screen off) and get song suggestions. An account is optional and backs playlists up; the app works fully signed out.

---

## 1. Summary

| Area                  | Decision                                                                                  | Record | Owner                                       |
| --------------------- | ----------------------------------------------------------------------------------------- | ------ | ------------------------------------------- |
| Development framework | React Native with Expo, TypeScript                                                        | A1     | Sophia Perez                                |
| Target devices        | Android and iOS phones, portrait only                                                     | A2     | Sophia Perez                                |
| Navigation strategy   | Expo Router: 4 bottom tabs, mini-player, Now Playing modal                                | A3     | Sophia Perez                                |
| Repo setup            | One GitHub repo, protected `main`, one branch per task                                    | A4     | Sophia Perez                                |
| Project dependencies  | See Section 3                                                                             | —      | Sophia Perez (+ Ebube for backend packages) |
| Playback epic         | expo-audio + our own queue, shuffle, repeat and volume logic                              | A5–A10 | Sophia Perez                                |
| Hardware integrations | expo-audio, one shared player; background + lock-screen controls (development build only) | B1     | Ebube Okutalukwe                            |
| Database              | AsyncStorage on the device; one Supabase `playlists` table with RLS for backup            | B2     | Ebube Okutalukwe                            |
| Authentication        | Supabase Auth, email and password, account optional                                       | B3     | Ebube Okutalukwe                            |
| AI features           | Rule-based suggestions from play history — **not implemented**                            | B4     | Ebube Okutalukwe                            |

Every Architecture Decision Record below uses the same fields: **User story / need → Context → Decision → Alternatives considered → Consequences → Done when → Owner → Status.**

---

## 2. Architecture A — Foundation

### A1 — Development framework

- **User story / need:** As the team, we need one framework all four of us can build in, test on Android, and explain at marking.
- **Context:** The app must run on Android (charter constraint). The course covers React Native, and the team works in JavaScript. We want every member able to run the app on a phone or emulator in the first week, without each person setting up a full native Android toolchain first.
- **Decision:** **React Native with Expo**, using Expo's TypeScript template.
  - Use the current stable Expo SDK at repo setup (SDK 57 with React Native 0.86 at time of writing, per the [Expo SDK 57 changelog](https://expo.dev/changelog/sdk-57)). We don't upgrade the SDK mid-project unless the team votes to.
  - **Corrected 2026-12-03:** the project now runs **Expo SDK 58 with React Native 0.88**. The upgrade was forced, not chosen — see A11.
  - UI work can run in **Expo Go**. Playback testing uses a **development build** (`npx expo run:android`), because background-audio settings only take effect in a built app ([Expo Audio docs](https://docs.expo.dev/versions/latest/sdk/audio/)).
  - Testers install an internal APK; the app is never published to a store (charter constraint).
- **Alternatives considered:**
  - _Bare React Native CLI_ — every member would need Android Studio and native config from day one; no planned feature needs it.
  - _Flutter_ — uses Dart, which this course doesn't teach.
  - _Ionic / Cordova_ — web-view apps; background audio and media controls are weaker.
- **Consequences:** One codebase with hot reload and Expo's maintained modules for audio and UI. TypeScript is Expo's default; we keep types light (mainly the `Track` and player state types) so it catches mistakes without slowing the team down. If a feature later needs a native library, Expo development builds support it without leaving Expo.
- **Done when:** a new Expo project runs on the emulator and on at least one member's phone.
- **Owner:** Sophia Perez · **Status:** Proposed — team vote at next meeting

### A2 — Target devices

- **User story / need:** As a listener with an Android phone, I can install and use SIDE A.
- **Context:** Android is required. The SIDE A wireframe is a phone screen in portrait. The charter's Definition of Done says every task must run on an Android device or emulator.
- **Decision:** **Android and iOS phones, portrait orientation locked** (`"orientation": "portrait"` in `app.json`), using Expo's default minimum Android version.
  Test setup:
  1. Android emulator (Pixel profile, recent Android version) on each developer's machine
  2. At least two members' physical Android phones (charter action item), because background playback must be checked on a real device
- **Alternatives considered:** tablets and landscape (extra layouts nobody will test or mark). _iOS was originally excluded here for lack of Apple hardware; it was added later because a team member tests on an iPhone and the course instructor asked for iPhone testing. Expo builds both from one codebase, so the cost was layout checking rather than a second toolchain._
- **Consequences:** Layouts only handle phone widths in portrait. Supporting iOS ties the project to whichever SDK the App Store build of Expo Go ships, because each Expo Go build supports exactly one Expo SDK (see A11).
- **Done when:** two members confirm a working Android device or emulator on the board.
- **Owner:** Sophia Perez · **Status:** Proposed

### A3 — Navigation strategy

- **User story / need:** As a listener, I can move between the main areas of the app in one tap, and see what's playing from any screen.
- **Context:** The wireframe has several main areas, a full turntable player, and sign-in screens. Music keeps playing while the user browses, so playback controls need to stay visible across tabs.
- **Decision:** **Expo Router** (file-based routing built on React Navigation) with **bottom tabs**, a **persistent mini-player**, and a **full-screen Now Playing modal**.

  ```
  src/app/
  ├── _layout.tsx            # root: Theme, Auth, Library and Player providers; root stack
  ├── sign-in.tsx            # account screen, opened as a modal (details: Architecture B, B3)
  ├── (tabs)/
  │   ├── _layout.tsx        # bottom tab bar, with the mini-player above it
  │   ├── index.tsx          # Library: record shelf, songs, artists, recently played
  │   ├── search.tsx         # Search
  │   ├── for-you.tsx        # suggestions (see B4)
  │   └── playlists.tsx      # playlists
  ├── playlist/[id].tsx      # playlist and album detail
  ├── now-playing.tsx        # full-screen modal: turntable player
  ├── queue.tsx              # up next
  └── credits.tsx            # music credits and licences (see B1 and course rule 3)
  ```

  - **Tabs:** Library, Search, For you, Playlists.
  - **A stack route** (`playlist/[id]`) serves both playlist and album detail.
  - **Mini-player** sits above the tab bar in the root layout, so it stays on every tab. Tapping it opens Now Playing.
  - **Now Playing** is a modal: it slides up over the tabs and closes with swipe-down or a back press, leaving the user where they were.

- **Alternatives considered:**
  - _React Navigation set up by hand_ — same result with more boilerplate; Expo Router is built on it anyway.
  - _Drawer menu_ — hides the three main areas behind a menu, which the wireframe doesn't use.
  - _Now Playing as a fourth tab_ — would take the user away from what they were browsing every time they open the player.
- **Consequences:** The `app/` folder is the navigation map, so any member can add a screen by adding a file. Library and Playlists screens (Adrian) and remaining wireframe screens (David, Usability) plug into this structure.
- **Done when:** the app opens to four working tabs, the mini-player shows on each, and Now Playing opens and closes from it.
- **_Corrected 2026-12-03:_** _routes live in `src/app/`, not `app/`; the three wireframe tabs became four (Library, Search, For you, Playlists); and sign-in is a single `sign-in.tsx` modal rather than an `(auth)/` group._
- **Owner:** Sophia Perez (decision) · David Azuka builds the remaining screens (Usability epic) · **Status:** Proposed

### A4 — Repo setup

- **User story / need:** As a team member, I can clone the repo, run the app, and work on my task without breaking anyone else's work.
- **Context:** The charter requires: no direct commits to `main`, one branch per task, a teammate's review on every pull request, and commits linked to tasks (for example "Closes #12").
- **Decision:**
  - **One GitHub repo**, linked to the team's GitHub Project board.
  - **`main` is protected:** merging needs a pull request with at least one approving review.
  - **Branch per task**, named after its board issue: `feature/12-shuffle`, `fix/18-seek-bar`.
  - **Pull requests** say `Closes #<issue>` so the card moves to Done when merged.
  - **Linting:** ESLint and Prettier through `npx expo lint`, so reviews focus on logic, not formatting.
  - **Secrets:** a `.env.example` lists every key with no values; the real `.env` is in `.gitignore`.
  - **README** lists setup steps: install Node LTS, `npm install`, `npx expo start`, and how to make a development build.
  - **Folders:**
    ```
    src/app/         screens and navigation (A3)
    src/components/  shared UI, split into ui/ player/ library/ account/
    src/context/     Auth, Library and Player providers (A5–A10, B2–B3)
    src/services/    audio, jamendo, medialibrary, storage
    src/lib/         Supabase client (B3)
    src/schemas/     zod validation (B3)
    src/theme/       colours, fonts, spacing, typography
    src/types/       Song, Playlist and other shared types
    src/utils/       search ranking
    assets/          fonts and icons
    ```
- **Alternatives considered:** a separate `dev` branch (an extra merge step a four-person team doesn't need); committing straight to `main` (breaks the charter).
- **Consequences:** Every change is reviewed and traceable to a card, which also shows each member's work on the board.
- **Done when:** the repo exists, all four members are invited, `main` is protected, and a fresh clone runs by following the README.
- **Owner:** Sophia Perez · **Status:** Proposed

---

### A11 — Expo SDK 58 upgrade

> Added 2026-12-03 by Ebube Okutalukwe. A1 says the SDK is not upgraded mid-project without a team vote, so this records why it happened and needs that vote retrospectively.

- **User story / need:** As a team member testing on an iPhone, I can open the project in Expo Go.
- \*\*Context: Expo SDK version, and it had moved to SDK 58 while the project was on 57, so Expo Go refused to open the project ("Project is incompatible with this version of Expo Go"). Expo documents only two other ways onto a physical iPhone, and both need an Apple Developer Program membership (99 USD a year): building Expo Go with `eas go` and distributing through TestFlight, or an EAS development build. The iOS Simulator route needs macOS, which the member testing does not have.
- **Decision:** Upgrade the project to **Expo SDK 58** (React Native 0.88, React 19.3), on branch `chore/upgrade-sdk-58`.
- **Alternatives considered:**
  - _Pay for an Apple Developer Program membership_ — a cost the charter's free-app constraint makes awkward to justify, and provisioning takes time the schedule does not have.
  - _Test on Android only_ — allowed by the course rules (rule 1 requires Android), but the instructor asked for iPhone.
  - _Stay on SDK 57 and demonstrate on a simulator_ — needs a Mac that nobody on the team has.
- **Consequences:** React Native 0.88 tightened its TypeScript types, which broke four call sites (a `ColorValue` that may now be `null` or a number, a `TextInput` ref type, and a `ListFooterComponent` that no longer accepts `null`); all four were fixed. `expo-doctor` went from one failure to 20/20, and the duplicate `@expo/ui` native module disappeared. Every team member must reinstall dependencies after pulling, because `package-lock.json` was regenerated. The project is now tied to whichever SDK Expo Go ships, so this can recur.
- **Done when:** the project opens in App Store Expo Go on an iPhone, `npx tsc --noEmit` passes, and both the iOS and Android bundles build.
- **Owner:** Ebube Okutalukwe · **Status:** Implemented on a branch; **needs a retrospective team vote per A1**

---

## 3. Project dependencies

Installed with `npx expo install` so versions match the Expo SDK. Only packages with a named use are added.

| Package                                                                    | Used for                                                                                                                                                                                             | Record  |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `expo`, `react-native`, `typescript`                                       | Framework                                                                                                                                                                                            | A1      |
| `expo-router` (+ `react-native-screens`, `react-native-safe-area-context`) | Tabs, playlist stack, Now Playing modal                                                                                                                                                              | A3      |
| `expo-audio`                                                               | Playing tracks, background playback, lock-screen controls                                                                                                                                            | A5–A6   |
| _No slider package_                                                        | **Corrected 2026-12-03:** `@react-native-community/slider` was planned but never installed. The seek bar and volume slider are a custom `PanResponder` component, `src/components/player/Slider.tsx` | A5, A10 |
| `react-native-reanimated`                                                  | Spinning record and tonearm on Now Playing                                                                                                                                                           | A5      |
| `react-native-gesture-handler`                                             | Swipe-down to close Now Playing                                                                                                                                                                      | A3      |
| `@expo/vector-icons`                                                       | Play, pause, skip, shuffle, repeat, volume icons                                                                                                                                                     | All     |
| `expo-image`                                                               | Cover art with caching and placeholders                                                                                                                                                              | A3, A5  |
| `expo-font`                                                                | Wireframe typography                                                                                                                                                                                 | All     |
| ESLint + Prettier (via `npx expo lint`)                                    | Consistent code for reviews                                                                                                                                                                          | A4      |
| Jest + React Native Testing Library                                        | **Planned, not installed as of 2026-12-03.** The queue, shuffle and repeat tests promised in A7–A9 do not exist                                                                                      | A7–A9   |
| `@supabase/supabase-js`                                                    | Auth and the playlist backup table                                                                                                                                                                   | B2–B3   |
| `@react-native-async-storage/async-storage`                                | Playlists, play history, favourites, and the auth session                                                                                                                                            | B2–B3   |
| `react-hook-form`, `zod`, `@hookform/resolvers`                            | Sign-in and sign-up validation                                                                                                                                                                       | B3      |
| _No AI package_                                                            | Suggestions are rule-based and computed on the device                                                                                                                                                | B4      |

**No extra state library (Redux, Zustand) and no UI kit.** Player state lives in React Context with `useReducer`, which is built into React and covered in the course; it's enough for one player. A UI kit's Material styling would fight the custom turntable look, so we use `StyleSheet` with a shared `theme.ts`.

---

## 4. Architecture A — Playback epic

All playback features share one design: **expo-audio plays one track at a time, and our own `PlayerProvider` decides which track comes next.** Each feature below is a separate record.

**Shared track shape.** The music source is still an open team vote (royalty-free tracks, bundled tracks, or files on the phone; see the charter's Risks table). Playback only ever receives this shape, so it works with whichever source wins, and only a small adapter changes:

```ts
type Track = {
  id: string;
  title: string;
  artist: string;
  artworkUri?: string;
  audioUri: string; // remote URL or bundled/local file — expo-audio plays both
  durationSec?: number;
};
```

### A5 — Play, pause and seek

- **User story:** As a listener, I can play and pause a track and drag to any point in it, from the mini-player or Now Playing.
- **Context:** This is the core of the app. Controls appear in two places (mini-player and Now Playing), so they must share one source of truth.
- **Decision:**
  - One **`expo-audio` player** created once in `PlayerProvider` (root layout), not per screen, so playback continues while navigating.
  - Play/pause buttons call `player.play()` / `player.pause()`.
  - The seek bar (`@react-native-community/slider`) reads current time and duration from `useAudioPlayerStatus` and calls `player.seekTo(seconds)` when released.
  - The turntable record spins (Reanimated) only while playing.
- **Alternatives considered:**
  - _`expo-av`_ — older Expo audio module, replaced by `expo-audio`.
  - _`react-native-track-player`_ — strong features but a third-party native module with more setup; kept as a fallback (see A6).
  - _A player per screen_ — music would stop or double up when changing screens.
- **Consequences:** Every screen reads the same player state through `usePlayer()`, so the mini-player and Now Playing never disagree.
- **Done when:** a track plays, pauses and seeks from both the mini-player and Now Playing, on an Android device.
- **Owner:** Sophia Perez · **Status:** Proposed

### A6 — Background playback (screen off)

- **User story:** As a listener, I can lock my phone or switch apps and the music keeps playing, with controls on the lock screen.
- **Context:** Listed in the charter's project overview. On Android, the Expo docs say that without lock-screen controls background audio "will stop after approximately 3 minutes" ([Expo Audio docs](https://docs.expo.dev/versions/latest/sdk/audio/)).
- **Decision:**
  - Set the audio mode with `shouldPlayInBackground: true`.
  - Keep the `expo-audio` config plugin's `enableBackgroundPlayback` on (its default), which adds Android's media-playback foreground service.
  - Call `player.setActiveForLockScreen(true, { title, artist, artworkUrl })` whenever a new track starts.
  - Test on a **development build on a physical phone**, not Expo Go.
- **Alternatives considered:** `react-native-track-player`, which has built-in lock-screen next/previous buttons. We switch to it only if testing shows `expo-audio` can't provide the controls we need.
- **Consequences:** Playback works with the screen off using the same module as A5. The lock-screen notification and speaker/headphone handling also belong to hardware integrations (Architecture B, B1); Sophia and Ebube review each other's sections so they match.
- **Done when:** a track keeps playing for more than 5 minutes with the screen locked, and play/pause works from the lock screen.
- **Owner:** Sophia Perez · **Status:** Proposed — needs a test on a real device

### A7 — Queue, next and previous

- **User story:** As a listener, when I tap a song in a playlist or search results, the following songs play after it, and I can skip forward and back.
- **Context:** `expo-audio` plays one source at a time; it has no built-in queue. Shuffle and repeat (A8, A9) both depend on the queue.
- **Decision:** `PlayerProvider` keeps the queue in a `useReducer`:

  ```ts
  { queue: Track[]; originalQueue: Track[]; index: number;
    shuffle: boolean; repeat: 'off' | 'all' | 'one'; volume: number }
  ```

  - Tapping a track loads the whole list it came from and starts at that track.
  - **Next** moves to `index + 1`.
  - **Previous** restarts the current track if more than 3 seconds have played; otherwise it goes to the previous track (the common music-app behaviour).
  - When the status reports the track **finished**, the reducer decides what plays next using the repeat rules in A9.

- **Alternatives considered:** a state library such as Redux or Zustand (not needed for one player); `react-native-track-player`'s built-in queue (see A6).
- **Consequences:** The queue logic is plain functions with no audio code, so it can be unit-tested with Jest.
- **Done when:** next, previous and auto-advance work on a 3+ track list, with unit tests for the reducer.
- **Owner:** Sophia Perez · **Status:** Proposed

### A8 — Shuffle

- **User story:** As a listener, I can turn shuffle on to hear the rest of the list in random order, and turn it off to go back to the original order.
- **Context:** Part of the Playback epic in the charter. Shuffle must not interrupt the song that's already playing.
- **Decision:**
  - **On:** keep the current track playing, and shuffle the remaining tracks with the Fisher–Yates algorithm (every order equally likely). The original order is saved in `originalQueue`.
  - **Off:** restore `originalQueue` and continue from the current track's position in it.
  - Shuffle stays on for the session until the user turns it off.
- **Alternatives considered:** picking a random track each time (repeats songs before others have played); `Array.sort(() => Math.random() - 0.5)` (biased, so some orders come up more than others).
- **Consequences:** No repeats until the whole list has played, and turning shuffle off feels predictable.
- **Done when:** shuffling a 10-track list plays all 10 once with the current track unchanged, and turning it off restores the order. Unit tests cover both.
- **Owner:** Sophia Perez · **Status:** Proposed

### A9 — Repeat

- **User story:** As a listener, I can repeat the whole list or the current song.
- **Context:** Part of the Playback epic in the charter. The repeat mode decides what happens when a track ends, so it works together with A7.
- **Decision:** One repeat button that cycles **Off → All → One**, with a different icon for each.
  | Mode | When a track ends | When the last track ends |
  |---|---|---|
  | Off | Next track | Stop |
  | All | Next track | Back to the first track |
  | One | Same track again | Same track again |
  Pressing **Next** during Repeat One still skips to the next track, so the user is never stuck.
- **Alternatives considered:** two separate buttons (more clutter on the turntable layout); Repeat One also blocking Next (users find that confusing).
- **Consequences:** The rules are a small table in the reducer and easy to test.
- **Done when:** all three modes behave as in the table, with unit tests.
- **Owner:** Sophia Perez · **Status:** Proposed

### A10 — Volume

- **User story:** As a listener, I can change the volume from Now Playing.
- **Context:** Part of the Playback epic in the charter. Android phones also have hardware volume buttons that control the system media volume.
- **Decision:**
  - A **volume slider** on Now Playing sets `player.volume` (0 to 1). This is the app's own playback volume, kept in `PlayerProvider` state so it applies to every track.
  - **Hardware volume buttons** keep controlling the phone's media volume as normal; we don't override them.
- **Alternatives considered:** changing the system volume from the app (needs an extra native library and overrides the phone's own setting); no in-app volume (it's listed in the charter's Playback epic).
- **Consequences:** No extra permissions or libraries. The volume resets to 100% when the app restarts; saving it between sessions can be added later if the team wants it.
- **Done when:** the slider changes loudness smoothly, the setting carries over to the next track, and hardware buttons still work.
- **Owner:** Sophia Perez · **Status:** Proposed

---

## 5. Architecture B

> **Written:** 2026-12-03, against the code as built. Supersedes the October draft
> `architecture-b-sections.md`, whose proposals were overtaken by the team's Nov 26 vote
> (optional account, email-only sign-in) and by the move to streamed music. Differences
> from that draft are recorded under _Alternatives considered_ in each record below.

### B1 — Hardware integrations

- **User story / need:** As a listener, I can keep music playing with the screen off, control it from the lock screen, and hear it through the speaker or my headphones.
- **Context:** A6 requires background playback. Expo's audio docs note that on Android, audio stops after about three minutes in the background unless a media notification is active, so lock-screen controls are a requirement, not a nicety. Audio output is the only hardware this app touches: there is no camera, microphone or sensor use. iOS does not let a third-party app read the phone's own music library, which rules out device files as a music source.
- **Decision:** One shared `expo-audio` player, owned by `src/services/audio.ts`, so no screen talks to `expo-audio` directly.
  - The audio mode is set once: `playsInSilentMode: true` (iOS plays with the mute switch on), `shouldPlayInBackground: true`, and `interruptionMode: 'doNotMix'`, which lock-screen controls require.
  - Lock-screen metadata (title, artist, album, artwork) is published with `setActiveForLockScreen` and refreshed per track with `updateLockScreenMetadata`.
  - Those calls are **skipped in Expo Go**, detected with `Constants.executionEnvironment === ExecutionEnvironment.StoreClient`, because Expo Go ignores `app.json` plugins and has no background playback service.
  - Volume is a value between 0 and 1 set on the player by an in-app slider; the phone's own volume buttons keep working.
- **Alternatives considered:**
  - _`expo-av`_ — the previous Expo audio API, superseded by `expo-audio`.
  - _`react-native-track-player`_ — more capable, but a native module requiring a development build from day one and more than this scope needs.
  - _Foreground-only playback_ — fails A6.
  - _Reading the device music library_ — impossible on iOS, which is why music is streamed instead (see B2).
  - _Haptics and fingerprint login_ (`expo-haptics`, `expo-local-authentication`, proposed in the October draft) — dropped as out of scope for version 1.
- **Consequences:** Background and lock-screen playback cannot be demonstrated in Expo Go; a development build is needed, and no development build has been made yet. On Android in Expo Go, playback is expected to stop after about three minutes in the background. Per Expo's docs, audio stops when headphones or Bluetooth disconnect; the app does not resume automatically. `load()` returns `false` for a track with no audio URL, so a bad track fails loudly rather than playing silence.
- **Done when:** a track plays for more than five minutes with the screen locked on a real phone in a development build, and the lock screen shows the title, artist and artwork.
- **Owner:** Ebube Okutalukwe · **Status:** Implemented in code; device behaviour not yet verified

### B2 — Database

- **User story / need:** As a listener, my playlists, favourites and recently played survive closing the app; if I make an account, my playlists can be backed up.
- **Context:** The Nov 26 vote made accounts optional, so the app must be fully usable with no network and no account. Music is streamed from Jamendo (see B4 and the README), so the app does not own a track catalogue and has nothing to store about tracks beyond what a playlist needs to find them again.
- **Decision:** Two tiers, with the device as the source of truth.
  1. **On device — AsyncStorage.** Keys `@grooveroom/playlists`, `@grooveroom/play-history` (newest first, capped at 200 entries) and `@grooveroom/favourites`. Malformed entries are dropped on read rather than crashing.
  2. **Backup — Supabase Postgres.** One table, `public.playlists`, holding `id`, `user_id`, `name`, a `songs` JSONB column and `updated_at`. Row-level security is enabled with four policies (select, insert, update, delete), each scoped to `auth.uid() = user_id`. `unique (user_id, name)` enforces the same duplicate-name rule as the app, and `name` is checked at 1–60 characters.
- **Alternatives considered:**
  - _Seven normalised tables_ (`profiles`, `tracks`, `library_items`, `playlists`, `playlist_tracks`, `listening_history`, `track_feedback`), proposed in the October draft — rejected because that design assumed the app owned a track catalogue. It does not; Jamendo does. Six of the seven tables would have been empty or duplicated the API.
  - _Firebase Firestore_ — a document store fits ordered playlists less well, and the team already needed Supabase for auth.
  - _`expo-sqlite` on the device_ — more power than key-value storage needs, and no help with backup.
  - _Local only, no cloud_ — would make the optional account pointless.
- **Consequences:** Storing songs as JSONB rather than a join table means a restored playlist is matched back to tracks by title, artist and duration, which is lossy but survives a track's Jamendo id changing. The app does not yet write to Supabase; `LibraryContext.persistPlaylists` carries a TODO for it, and the team agreed it ships only if time allows. Until then an account changes nothing but the account icon.
- **Done when:** an unauthenticated REST `GET /rest/v1/playlists` using only the public key returns `[]`, and a playlist created on one device appears after signing in on another.
- **Owner:** Ebube Okutalukwe · **Status:** Schema written and RLS enabled; app-side backup not implemented

### B3 — Authentication

- **User story / need:** As a listener, I can use the whole app without an account, and optionally create one so my playlists can be backed up.
- **Context:** The Nov 26 vote settled three things: the account is optional, sign-in is email and password only, and Google sign-in is dropped. The app must therefore run with no Supabase configuration at all.
- **Decision:** Supabase Auth, wrapped in `AuthContext` so screens never call `supabase.auth` directly.
  - `signInWithPassword`, `signUp` and `signOut`, exposed through `useAuth()`.
  - The session is restored on launch and kept current by an `onAuthStateChange` listener; `supabase-js` persists it in AsyncStorage.
  - Input is validated with zod before any request (`src/schemas/auth.ts`).
  - **Unknown email and wrong password return the same message**, "Wrong email or password", so the form cannot be used to discover which addresses have accounts. Sign-up errors are equally vague about whether an email is already registered.
  - Without `.env`, `src/lib/supabase.ts` exports `null`, `AuthProvider` stays signed out, and the UI reports that sign-in is unavailable instead of crashing.
- **Alternatives considered:**
  - _`expo-secure-store` for the session_, proposed in the October draft — rejected because `supabase-js` manages its own storage and swapping it adds a failure point; the stored token is short-lived and every row it can reach is already constrained by RLS.
  - _Firebase Auth_ — would split auth and database across two providers.
  - _A custom login on a Node API_ — means owning password hashing and reset email, with no marks for it.
  - _Google / OAuth sign-in_ — dropped by the Nov 26 vote.
  - _Password reset by email_ — deferred; not required by any charter story.
- **Consequences:** "Confirm email" is switched off in Supabase, so signing up logs the user straight in with no verification step. There is no password reset in version 1. Because the account unlocks nothing yet (see B2), signing in currently changes only the account icon.
- **Done when:** sign in, sign up, sign out and session restore after a force-quit all work against the live project on a device, and an anonymous read of `playlists` returns no rows.
- **Owner:** Ebube Okutalukwe · **Status:** Implemented; not yet verified on a device

### B4 — AI features

- **User story / need:** As a listener, I get song suggestions on the For you tab, with a reason I can understand.
- **Context:** The Team Charter promises song suggestions beyond the course guidelines. The guidelines themselves do not require an AI feature. **This is the one Architecture B item that is not built:**
- **Decision:** Rule-based suggestions computed on the device from the play history already stored in AsyncStorage.
  - Rank candidate tracks by how often the listener has played that artist and that album, exclude anything already dismissed, and show each suggestion with the reason it was chosen ("because you played Marlo Vane").
  - No model, no external AI service and no API key in the app.
- **Alternatives considered:**
  - _An LLM "describe a mood, get a playlist" feature_, proposed in the October draft — it needs a key, which could only live server-side in a Supabase Edge Function, and any paid service conflicts with the course rule that the app is free.
  - _Spotify's recommendation API_ — closed to applications registered after 27 November 2024.
  - _Training a model on track data_ — far beyond the scope and timeline.
  - _Jamendo's own `musicinfo` tags_ — available and a sensible later improvement, but it makes suggestions depend on a network call where play history does not.
- **Consequences:** Suggestions only become useful once there is play history, which needs tracks that actually play; until the catalogue was wired to Jamendo this feature had nothing to work from. **Counting plays is arithmetic, not machine learning.** If the instructor requires a model-based feature, this does not qualify, and the team has no record of confirming what counts. That question is still open and is the risk on this record.
- **Done when:** For you lists at least three suggestions, each with a reason, derived from real play history, and a dismissed suggestion stays dismissed after a restart.
- **Owner:** Ebube Okutalukwe · **Status:** **Not implemented.** Open question with the instructor

---

## 6. Attribution list

Roles come from the Team Charter. Review partners follow the charter: Member 1 with Member 4 (David and Adrian), Member 2 with Member 3 (Sophia and Ebube).

| Work                                                                                   | Responsible                                | Reviewer            |
| -------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------- |
| A1 Framework, A2 Target devices, A3 Navigation, A4 Repo setup                          | Sophia Perez                               | Ebube Okutalukwe    |
| Section 3 Project dependencies                                                         | Sophia Perez (Ebube adds backend packages) | Ebube Okutalukwe    |
| A5–A10 Playback epic (play/pause/seek, background, queue, shuffle, repeat, volume)     | Sophia Perez                               | Ebube Okutalukwe    |
| B1–B4 Hardware, database, authentication, AI; Account access and Recommendations epics | Ebube Okutalukwe                           | Sophia Perez        |
| Usability epic: building the navigation and remaining wireframe screens on top of A3   | David Azuka                                | Adrian Lexter Paule |
| Library and Playlists epics, using the `Track` shape and the Collection routes         | Adrian Lexter Paule                        | David Azuka         |
| Final check of this file before submission                                             | Adrian Lexter Paule (charter lead)         | —                   |

### Board cards for Architecture A

| Card                                                                       | Assignee     | Definition of Done                                  |
| -------------------------------------------------------------------------- | ------------ | --------------------------------------------------- |
| Write A1–A4 and dependencies in ARCHITECTURE.md                            | Sophia Perez | Merged through a PR reviewed by Ebube               |
| Write Playback records A5–A10                                              | Sophia Perez | Merged through a PR reviewed by Ebube               |
| Create repo, protect `main`, invite team, add README and `.env.example`    | Sophia Perez | All four members can clone and run the app          |
| Initialize Expo app with four tabs, mini-player slot and Now Playing modal | Sophia Perez | Runs on the emulator; tabs and modal open           |
| Test background playback on a development build                            | Sophia Perez | Plays >5 minutes with screen locked on a real phone |

---

## 7. Change log

| Date       | Change                                                                                                                                                                                                                                                                                                                                          | By               |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| 2026-10-15 | Draft v1 of Architecture A (A1–A10)                                                                                                                                                                                                                                                                                                             | Sophia Perez     |
| 2026-12-03 | Architecture B records B1–B4 written against the code as built; supersedes `architecture-b-sections.md`                                                                                                                                                                                                                                         | Ebube Okutalukwe |
| 2026-12-03 | Part A facts reconciled with the built app: Android-only to Android and iOS (A2); three tabs (Listen, Collection, Search) to four (Library, Search, For you, Playlists) (A3, intro, board card); route folder `app/` to `src/app/` and `(auth)/` group to a single `sign-in.tsx` (A3). Decisions and reasoning unchanged; needs Sophia's review | Ebube Okutalukwe |
| 2026-12-03 | A11 added: Expo SDK 57 to 58 upgrade, forced by Expo Go dropping SDK 57. Needs a retrospective team vote per A1                                                                                                                                                                                                                                 | Ebube Okutalukwe |
| 2026-12-03 | Music source recorded as streamed from Jamendo (B2, B4); the `Track` adapter question below is settled by that                                                                                                                                                                                                                                  | Ebube Okutalukwe |
| 2026-12-03 | Section 3 corrected: `@react-native-community/slider` was never installed (a custom slider was built); Jest and RNTL are still not installed, so the A7–A9 tests do not exist. A4's folder list updated to the real `src/` layout                                                                                                               | Ebube Okutalukwe |
| _TBD_      | Update the `Track` adapter once the team votes on the music source                                                                                                                                                                                                                                                                              | Sophia Perez     |

## Sources

- [Expo Audio (expo-audio) documentation](https://docs.expo.dev/versions/latest/sdk/audio/)
- [Expo SDK 57 changelog](https://expo.dev/changelog/sdk-57)
- [Expo SDK 58 changelog](https://expo.dev/changelog/sdk-58)
- [Expo Go version mismatch](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/)
- [Jamendo API v3.0 documentation](https://developer.jamendo.com/v3.0)
- [Jamendo API terms of use](https://devportal.jamendo.com/api_terms_of_use)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
