<div align="center">

# GrooveRoom

**A free, ad-free music player for Android and iOS, built with Expo and React Native.**
A turntable-style player, a "record shelf" library, search, playlists, and an optional account.
Music is streamed from [Jamendo](https://www.jamendo.com) under Creative Commons licences.

`Expo SDK 58` · `React Native 0.88` · `React 19.3` · `TypeScript (strict)` · `Expo Router` · `Supabase Auth`

</div>

> **About this document.** This README is the central technical documentation for the project. It was written from the code in the repository on `main` (latest commit `38a58cb`, 4 Dec 2026), not from earlier plans. Where a feature has files but is not actually reachable in the app, it is listed as **partial** or **not implemented**. Where something could not be checked from the repository alone (live services, real-device behaviour), it is marked **⚠ Unverified** and explained in [section 10.4](#104-what-could-not-be-verified).
>
> The app was called **SIDE A** in early design documents (`architecture/ARCHITECTURE.md` still uses that name). It ships as **GrooveRoom**.

---

## Table of contents

1. [Project overview](#1-project-overview)
2. [Technology stack](#2-technology-stack)
3. [Project architecture](#3-project-architecture)
4. [Development journey](#4-development-journey)
5. [Features and functionality](#5-features-and-functionality)
6. [Backend and database](#6-backend-and-database)
7. [Frontend implementation](#7-frontend-implementation)
8. [Environment and configuration](#8-environment-and-configuration)
9. [Installation and setup](#9-installation-and-setup)
10. [Testing and validation](#10-testing-and-validation)
11. [Deployment](#11-deployment)
12. [Current project status](#12-current-project-status)
13. [Team, licensing and credits](#13-team-licensing-and-credits)

---

## 1. Project overview

### What it is

GrooveRoom is a mobile music player for phones. You open it, see a shelf of albums, tap a song, and a record spins on a turntable while the music plays. You can search, build playlists, and keep listening with the screen off. Creating an account is optional; the whole app works without one.

### Why it exists

It is the group project for **SAIT CPRG 303 (Mobile Application Development)**. The course rules shaped several decisions in this repo:

| Course rule                                   | How the project answers it                                                                                                                   |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| The app must run on Android (iOS also wanted) | One Expo/React Native codebase; `app.json` configures both platforms                                                                         |
| Only music the team has the rights to         | Tracks are streamed from Jamendo, and every track's Creative Commons licence is read from the API and shown on the in-app **Credits** screen |
| Free app, no ads                              | No paid services, no ads, no tracking SDKs in `package.json`                                                                                 |
| Group work with traceable contributions       | Branch per task, pull requests into `main`, ownership comments at the top of each file                                                       |

### Who it is for

A listener who wants a simple, free player with a distinct look and no account wall.

### Main goals (as built)

- Browse a catalogue of 60 free tracks as albums, songs and artists.
- Play, pause, seek, skip, shuffle, repeat and set volume, with a mini player on every tab and a full Now playing screen.
- Search by title, album or artist, with ranked results.
- Create playlists and add or remove songs. Playlists survive closing the app.
- Optional email-and-password account through Supabase.
- Credit every artist and licence, with a link back to each track on Jamendo.

### Product decisions the team voted on (26 Nov 2026)

These come from `architecture/ARCHITECTURE.md` and the code comments:

- The account is **optional**.
- Sign-in is **email and password only** (Google sign-in dropped; `EXPO_PUBLIC_GOOGLE_SIGNIN` still exists in `.env.example` but nothing in `src/` reads it).
- **No ads.**
- The original plan to bundle royalty-free MP3 files in the app was **replaced by streaming from Jamendo**, partly because iOS does not let a third-party app read the phone's own music library.

---

## 2. Technology stack

Versions are exactly those in `package.json`.

### Core

| Layer      | Technology     | Version                                    | Used for                                  |
| ---------- | -------------- | ------------------------------------------ | ----------------------------------------- |
| Framework  | Expo           | `^58.0.0`                                  | Build tooling, native modules, dev server |
| Runtime    | React Native   | `0.88.1`                                   | Native UI                                 |
| UI library | React          | `19.3.0`                                   | Components and hooks                      |
| Language   | TypeScript     | `~6.0.3`                                   | Strict mode, `@/*` path alias             |
| Routing    | Expo Router    | `~58.0.34`                                 | File-based navigation, typed routes       |
| Compiler   | React Compiler | via `app.json` `experiments.reactCompiler` | Automatic memoisation                     |

### Feature libraries

| Area          | Package                                                        | Version              | Where it is used                               |
| ------------- | -------------------------------------------------------------- | -------------------- | ---------------------------------------------- |
| Audio         | `expo-audio`                                                   | `~58.0.12`           | `src/services/audio.ts` (one shared player)    |
| Animation     | `react-native-reanimated`                                      | `4.7.1`              | Spinning record and tone arm (`Turntable.tsx`) |
| Gestures      | `react-native-gesture-handler`                                 | `~3.3.0`             | `GestureHandlerRootView` in the root layout    |
| Images        | `expo-image`                                                   | `~58.0.19`           | Album art (`ArtworkTile.tsx`)                  |
| Icons         | `@expo/vector-icons`                                           | `^15.0.2`            | Ionicons throughout                            |
| Fonts         | `@expo-google-fonts/inter`, `@expo-google-fonts/space-grotesk` | `^0.4.2`, `^0.4.1`   | Inter 400/500/600, Space Grotesk 700           |
| Local storage | `@react-native-async-storage/async-storage`                    | `2.2.0`              | Playlists, history, favourites, auth session   |
| Backend       | `@supabase/supabase-js`                                        | `^2.119.2`           | Auth (and the unused backup table)             |
| Forms         | `react-hook-form`                                              | `^7.92.0`            | Sign-in and sign-up forms                      |
| Validation    | `zod`, `@hookform/resolvers`                                   | `^4.6.7`, `^7.0.9`   | Form rules in `src/schemas/auth.ts`            |
| Safe areas    | `react-native-safe-area-context`, `react-native-screens`       | `~5.11.1`, `~4.30.1` | Router dependencies                            |

### Tooling

| Tool           | Version                                 | Notes                                                                                                |
| -------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| ESLint         | `^9.0.0` + `eslint-config-expo ~58.0.4` | Flat config in `eslint.config.js`; run with `npx expo lint`                                          |
| `@types/react` | `~19.3.0`                               |                                                                                                      |
| VS Code        | `.vscode/settings.json`                 | Fix-all, organise imports and sort members on save; recommends the Expo Tools extension              |
| Claude Code    | `.claude/settings.json`                 | Enables the `expo@claude-plugins-official` plugin; `AGENTS.md` holds Expo guidance for AI assistants |

### Installed but not imported directly

These are in `package.json` but no file in `src/` imports them. Most are peer dependencies of Expo Router or Reanimated, or leftovers from the Expo template. Removing them has **not** been tested.

`expo-asset` (used as a config plugin in `app.json`), `expo-linking`, `react-native-screens`, `react-native-worklets` (peer deps), `react-native-web`, `expo-device`, `expo-system-ui`, `expo-glass-effect`, `@expo/ui`, `expo-symbols`, `expo-web-browser` (likely template leftovers).

### External services

| Service                                           | Purpose                           | Cost                      | Required?                              |
| ------------------------------------------------- | --------------------------------- | ------------------------- | -------------------------------------- |
| [Jamendo API v3.0](https://developer.jamendo.com) | Music catalogue and audio streams | Free, read-only client ID | **Yes** (without it there is no music) |
| [Supabase](https://supabase.com)                  | Optional accounts                 | Free tier                 | No (the app runs without it)           |

### What the project deliberately does not use

No Redux or Zustand (state is React Context), no UI kit (custom `StyleSheet` components with a shared theme), no analytics, no ads, no AI service. Jest and React Native Testing Library were planned in the architecture document but were **never installed**.

---

## 3. Project architecture

### 3.1 Layers

Screens never call services or Supabase directly. They go through three React Contexts, which call the services.

```mermaid
flowchart TD
    subgraph UI["Screens and components (src/app, src/components)"]
        Tabs["Tabs: Library, Search, For you, Playlists"]
        Stack["Stack screens: Now playing, Playlist or album, Credits, Queue, Sign in"]
        Mini["MiniPlayer on every tab"]
    end

    subgraph State["Contexts (src/context)"]
        Auth["AuthContext"]
        Lib["LibraryContext"]
        Player["PlayerContext"]
    end

    subgraph Services["Services (src/services, src/lib)"]
        AudioSvc["audio.ts"]
        Jam["jamendo.ts"]
        Media["medialibrary.ts"]
        Store["storage.ts"]
        SB["lib/supabase.ts"]
    end

    subgraph Outside["Outside the app"]
        Jamendo[("Jamendo API")]
        Supa[("Supabase Auth")]
        Phone[("Phone storage and audio output")]
    end

    UI --> State
    Player --> AudioSvc
    Lib --> Media
    Lib --> Store
    Media --> Jam
    Auth --> SB
    Player -- "logPlay()" --> Lib
    AudioSvc --> Phone
    Store --> Phone
    Jam --> Jamendo
    SB --> Supa
    SB --> Phone
```

### 3.2 Provider order

Set in `src/app/_layout.tsx`. Order matters: `PlayerProvider` calls `logPlay()` from the library, so it must sit inside `LibraryProvider`.

```mermaid
flowchart TD
    A["GestureHandlerRootView"] --> B["ThemeProvider (dark navigation theme)"]
    B --> C["AuthProvider"]
    C --> D["LibraryProvider"]
    D --> E["PlayerProvider"]
    E --> F["StatusBar + root Stack"]
```

### 3.3 Navigation map

```mermaid
flowchart LR
    Root["Root Stack"] --> T["(tabs)"]
    Root --> SI["sign-in (modal)"]
    Root --> NP["now-playing (full-screen modal)"]
    Root --> CR["credits"]
    Root --> PL["playlist/[id]"]
    Root --> Q["queue"]

    T --> L["Library (index)"]
    T --> S["Search"]
    T --> F["For you"]
    T --> P["Playlists"]

    L -- "album tap" --> PL
    L -- "info icon" --> CR
    L -- "account icon" --> SI
    S -- "album result" --> PL
    P -- "playlist tap" --> PL
    MP["MiniPlayer"] -- "tap" --> NP
    NP -- "list icon" --> Q
```

`playlist/[id]` is one screen with two modes. An id that starts with `album:` (for example `album:Night%20Drive`) shows an album from the catalogue with Play and Shuffle only. Any other id is a user playlist from storage and also shows **Add songs**.

### 3.4 Playback flow

```mermaid
sequenceDiagram
    actor User
    participant Screen as Library / Search / Playlist screen
    participant Player as PlayerContext
    participant Audio as services/audio.ts
    participant Lib as LibraryContext
    participant Store as AsyncStorage

    User->>Screen: Tap a song
    Screen->>Player: playSongs(list, startIndex)
    Player->>Player: Build queue (shuffled if shuffle is on)
    Player->>Audio: load(song, volume)
    alt song has no stream URL
        Audio-->>Player: false
        Player-->>Screen: error message
    else song loads
        Audio-->>Player: true
        Player->>Audio: play()
        Player->>Lib: logPlay(songId)
        Lib->>Store: save play history (max 200)
    end
    Screen->>Screen: router.push("/now-playing")
    Audio-->>Player: status updates about twice a second
    Player-->>Screen: usePlayerProgress() position and duration
```

### 3.5 Catalogue loading

```mermaid
sequenceDiagram
    participant App as LibraryProvider
    participant Media as medialibrary.ts
    participant Jam as jamendo.ts
    participant API as Jamendo API
    participant Store as storage.ts

    App->>Media: loadCatalogSongs()
    par in parallel
        Media->>Jam: loadCatalog()
        alt cached this session
            Jam-->>Media: cached catalogue
        else first load
            Jam->>API: GET /v3.0/tracks (15 s timeout)
            API-->>Jam: JSON, HTTP 200 even on failure
            Jam->>Jam: check headers.status, drop tracks with no audio
            Jam-->>Media: songs + credits
        end
    and
        App->>Store: loadPlaylists(), loadPlayHistory()
    end
    Media-->>App: songs
```

### 3.6 Sign-in flow

```mermaid
flowchart TD
    Start["Open Account screen"] --> Cfg{"Supabase configured?"}
    Cfg -- "No" --> NA["Show 'Sign-in is unavailable on this device right now.'"]
    Cfg -- "Yes" --> Mode{"Signed in already?"}
    Mode -- "Yes" --> Out["Show email, Sign out, Back to music"]
    Mode -- "No" --> Form["Sign in / Create account form"]
    Form --> Val{"Zod validation passes?"}
    Val -- "No" --> Err["Show field errors"]
    Val -- "Yes" --> Call["supabase.auth call"]
    Call -- "ok" --> Done["onAuthStateChange sets user, screen closes"]
    Call -- "error" --> Gen["Show a generic error message"]
    Form --> Skip["'Continue without an account'"]
```

### 3.7 Repository layout

```text
GrooveRoom/
├── .claude/settings.json          # Claude Code plugin settings
├── .vscode/                       # Editor settings and extension recommendation
├── architecture/
│   ├── ARCHITECTURE.md            # Architecture decision records (A1–A11, B1–B4)
│   └── architecture-b-sections.md # October draft of part B (superseded)
├── assets/
│   ├── expo.icon/                 # iOS icon
│   └── images/                    # Android adaptive icon layers, splash icon, favicon (some are Expo template images)
├── scripts/reset-project.js       # Expo template script. DO NOT RUN, see section 12.4
├── src/
│   ├── app/                       # Routes (Expo Router)
│   │   ├── _layout.tsx            # Fonts, providers, root stack
│   │   ├── (tabs)/                # _layout, index (Library), search, for-you, playlists
│   │   ├── playlist/[id].tsx      # Playlist and album detail
│   │   ├── now-playing.tsx
│   │   ├── credits.tsx
│   │   ├── queue.tsx              # Placeholder
│   │   └── sign-in.tsx            # Re-exports AuthScreen
│   ├── components/
│   │   ├── account/AuthForm.tsx   # Sign-in / sign-up / signed-in views
│   │   ├── library/               # AlbumCard, ArtworkTile, SongRow, AddSongsModal, CreatePlaylistDialog
│   │   ├── player/                # MiniPlayer, Turntable, Controls, SeekBar, VolumeSlider, Slider, useFavourites
│   │   └── ui/                    # AppText, Button, Chip, EmptyState, IconButton, ListRow, LoadingState, ScreenContainer
│   ├── context/                   # AuthContext, LibraryContext, PlayerContext
│   ├── lib/supabase.ts            # Supabase client (or null when not configured)
│   ├── schemas/auth.ts            # Zod schemas
│   ├── services/                  # audio, jamendo, medialibrary, storage
│   ├── theme/                     # colors, fonts, spacing, typography, index
│   ├── types/index.ts             # Song, Playlist, RepeatMode, PlayHistoryEntry, TrackCredit
│   └── utils/search.ts            # Pure search and ranking functions
├── supabase/schema.sql            # playlists table and row-level security
├── .env.example                   # Environment variable template
├── AGENTS.md                      # Guidance for AI coding assistants
├── SCOPE-CHANGES.md               # Course deliverable. See section 12.4 about stale wording
├── app.json                       # Expo configuration
├── eslint.config.js
├── package.json
└── tsconfig.json
```

About 5,400 lines of TypeScript live under `src/`.

### 3.8 Key design decisions

| Decision                                                    | Reason                                                                                                                                         | Source                |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| One shared `expo-audio` player owned by `services/audio.ts` | No screen talks to the audio library directly, so there is a single place to fix audio bugs                                                    | `ARCHITECTURE.md` B1  |
| Progress is a separate context (`usePlayerProgress`)        | Position updates twice a second. Keeping it apart means only the seek bar and mini-player line re-render, not every screen using `usePlayer()` | `PlayerContext.tsx`   |
| Device is the source of truth for playlists                 | The account is optional, so the app must work with no network and no account                                                                   | `ARCHITECTURE.md` B2  |
| `supabase` client is `null` without env vars                | The app starts and works with no Supabase configuration                                                                                        | `src/lib/supabase.ts` |
| Pure search functions in `utils/search.ts`                  | No React in them, so they are easy to test (no tests exist yet)                                                                                | `search.ts`           |
| Custom `Slider` with React Native responder props           | No slider package was installed; PanResponder conflicted with the React Compiler                                                               | `Slider.tsx` comments |
| Streamed music, session-memory cache only                   | Jamendo's terms forbid offline storage                                                                                                         | `jamendo.ts`          |
| Expo SDK 58 upgrade (3 Dec)                                 | Expo Go dropped SDK 57, so iPhone testers could not open the project                                                                           | `ARCHITECTURE.md` A11 |

---

## 4. Development journey

Built from the 41 commits on `main` (16 by EBUBE VINCENT, 15 by Azuka Olisemelie David, 6 by LexterP-SAIT, 4 by Sophia). Work before the first commit (team charter, wireframes, task board) is not in the repository and is not described here.

```mermaid
gantt
    title Commits on main
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Setup
    Initial commit and architecture draft (David)   :2026-10-15, 1d
    section Auth and backend (Ebube)
    Schema, env template, Supabase client, AuthContext :2026-11-26, 1d
    Zod schemas and sign-in screen                  :2026-11-28, 2d
    section UI foundation (David)
    Theme, UI kit, root stack, four tabs            :2026-11-29, 1d
    section Library and Playlists (Adrian)
    Types, storage, LibraryContext, Library tab, Playlists :2026-11-29, 2d
    section Playback (Sophia)
    expo-audio service and PlayerContext            :2026-12-01, 1d
    MiniPlayer and Now playing                      :2026-12-01, 2d
    section Integration (David, Ebube)
    Providers, Search tab                           :2026-12-02, 1d
    SDK 58, Jamendo, Credits, wiring, lint, docs    :2026-12-03, 2d
```

### Phase 1: Repository and architecture draft (15 Oct)

- `Initial commit` and `Architecture file` (David). The October architecture draft proposed seven Supabase tables, AI playlists and bundled music. Most of this was later changed.

### Phase 2: Backend foundation (26 to 29 Nov, Ebube)

| Commit                                                                                       | What changed                                |
| -------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Add playlists table with row level security                                                  | `supabase/schema.sql`                       |
| Ignore `.env` and add env template                                                           | `.gitignore`, `.env.example`                |
| Add Supabase client with session stored on the device                                        | `src/lib/supabase.ts`                       |
| Add AuthContext                                                                              | Session restore, sign in, sign up, sign out |
| Add React Hook Form, Zod and Ionicons packages; Zod rules; sign-in and create-account screen | `schemas/auth.ts`, `AuthForm.tsx`           |
| Use shared theme colours in sign-in screen                                                   | After David's theme landed                  |

Merged as PRs #31, #32, #34.

### Phase 3: UI foundation (29 Nov, David)

Theme colours, shared UI components, root stack with fonts and dark theme, four-tab layout with a mini-player slot, and removal of the Expo starter screens. PR #33.

### Phase 4: Library and Playlists (29 to 30 Nov, Adrian)

Shared types, a placeholder sample catalogue, the AsyncStorage service, `LibraryContext` (first named `LibContext`, renamed on 30 Nov), library components, the Library tab with record shelf, songs and artists views, the Playlists tab and the playlist detail screen. PR #35.

### Phase 5: Playback (1 to 2 Dec, Sophia)

`expo-audio` service and `PlayerContext` with queue, shuffle, repeat and volume (PR #36); `MiniPlayer` with a progress line (PR #37); Now playing screen with turntable, seek bar, controls, volume and favourites (PR #39).

### Phase 6: Integration (2 Dec, David)

Wired the Library and Player providers, showed the mini player on every tab, added the Search tab (PR #38).

### Phase 7: Making it real (3 to 4 Dec, Ebube)

All of these are single commits on 3 Dec unless noted.

| Commit                                                    | Why it was needed                                                                                                                                                                         |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Upgrade to Expo SDK 58                                    | Expo Go dropped SDK 57. `expo-doctor` went from one failure to all 20 checks passing (per `ARCHITECTURE.md`). Four call sites broke on React Native 0.88's stricter types and were fixed. |
| Stream the catalogue from the Jamendo API                 | The sample catalogue had no playable audio, so nothing could play. Added `jamendo.ts` and `medialibrary.ts`.                                                                              |
| Add the music credits screen                              | Jamendo's terms require artist credit and a backlink; the course rule requires proof of rights                                                                                            |
| Wire up the play buttons and surface playback errors      | Tapping a song previously did nothing useful; failed loads were silent                                                                                                                    |
| Let the keyboard be dismissed on Search and Add songs     | Usability fix                                                                                                                                                                             |
| Fix the React Compiler lint errors introduced by SDK 58   | Lint was failing after the upgrade                                                                                                                                                        |
| Rewrite the README and complete the architecture document | Part B records, reconciled with the code                                                                                                                                                  |
| `Updated Scope Changes` (4 Dec)                           | Course deliverable                                                                                                                                                                        |

### Branches

| Branch                                                                                                                           | State                                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `main`                                                                                                                           | Everything above                                                                                                                                                                              |
| `adrian/library/library-and-playlists`, `auth/ebube`, `david`, `playback/engine`, `playback/mini-player`, `playback/now-playing` | Merged through PRs; kept on the remote                                                                                                                                                        |
| `playback/queue`                                                                                                                 | **Not merged.** Holds the full Queue screen (commit `e39fb5b`, 2 Dec). It branched before the Jamendo work, so merging it as-is would undo later changes; it needs a rebase onto `main` first |

---

## 5. Features and functionality

Legend: ✅ works in the code · 🟡 partial · ❌ not implemented. "Works in the code" means the code path exists and type-checks. It does not mean it was tested on a device by this document's author.

### 5.1 Library (tab)

| Feature                                                       | Status | Details                                                                                                               |
| ------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------- |
| Record shelf (horizontal album cards)                         | ✅     | Albums grouped from the catalogue by album name                                                                       |
| Songs and Artists views                                       | ✅     | Filter chips switch between Albums, Songs and Artists. Artists are sorted A to Z                                      |
| "Recently played"                                             | ✅     | Last 10 distinct songs from play history; falls back to the first 6 tracks (headed "Tracks") when there is no history |
| Loading skeleton, error state with **Try again**, empty state | ✅     |                                                                                                                       |
| Music credits button (info icon)                              | ✅     | Opens Credits                                                                                                         |
| Account button                                                | ✅     | Icon is filled when signed in                                                                                         |

### 5.2 Search (tab)

| Feature                                            | Status | Details                                         |
| -------------------------------------------------- | ------ | ----------------------------------------------- |
| Search by title, album, artist                     | ✅     | Filters: All, Songs, Albums, Artists            |
| Ranked results                                     | ✅     | See the scoring table below                     |
| Accent-insensitive, case-insensitive               | ✅     | `"Beyoncé"` matches `"beyonce"`                 |
| Multi-word queries                                 | ✅     | `"adele hello"` matches across artist and title |
| Tap a song → plays the results list from that song | ✅     |                                                 |
| Tap an artist → plays all their songs              | ✅     |                                                 |
| Tap an album → opens the album screen              | ✅     |                                                 |
| Search keeps its text when you switch tabs         | ✅     | State lives in the tab                          |

Search runs **on the device against the 60 loaded tracks**. `fetchCatalog(search)` in `jamendo.ts` accepts a search term, but nothing in the app calls it with one, so Search cannot find Jamendo tracks outside the loaded 60.

**Scoring (`src/utils/search.ts`).** Each text is scored against the query: exact `4`, starts with `3`, a later word starts with it `2`, contains `1`. Song score = max of title × 3, artist × 2, album × 2. Ties sort by name.

### 5.3 Playback

| Feature                           | Status | Details                                                                                                               |
| --------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------- |
| Play, pause, seek                 | ✅     | Seek bar with drag preview, commits on release                                                                        |
| Next / Previous                   | ✅     | Previous restarts the song if more than 3 s in (or if it is the first song), otherwise goes back                      |
| Shuffle                           | ✅     | Fisher–Yates; the current song stays first; turning it off restores the original order                                |
| Repeat                            | ✅     | Cycles off → all → one; a "1" badge marks repeat-one                                                                  |
| Volume                            | ✅     | 0 to 1, clamped. The phone's own volume buttons still work                                                            |
| Mini player on every tab          | ✅     | Artwork, title, artist, play/pause, thin progress line. Hidden until a song is loaded                                 |
| Now playing screen                | ✅     | Turntable animation (33⅓ RPM, 1800 ms per turn), tone arm swings on when playing                                      |
| Playback error banner             | ✅     | `"<title>" can't be played. The file was moved or deleted.` Dismissible; cleared by the next song                     |
| Play history                      | ✅     | Logged on every start, newest first, capped at 200                                                                    |
| Favourites (heart on Now playing) | 🟡     | Saved to AsyncStorage (`@grooveroom/favourites`). **There is no screen that lists favourites**                        |
| Background playback (screen off)  | 🟡     | Configured (`enableBackgroundPlayback`, `shouldPlayInBackground`). ⚠ Unverified on a device; does not work in Expo Go |
| Lock-screen controls and metadata | 🟡     | Code is written; skipped in Expo Go. ⚠ Unverified                                                                     |
| Queue screen                      | ❌     | `src/app/queue.tsx` is a placeholder showing "N songs up next". Full screen is on the unmerged branch                 |
| Reorder or remove "up next" songs | ❌     | `removeUpNext`, `moveUpNext`, `clearUpNext` exist in `PlayerContext` but no screen on `main` calls them               |

### 5.4 Playlists

| Feature                                       | Status | Details                                                                  |
| --------------------------------------------- | ------ | ------------------------------------------------------------------------ |
| Create a playlist                             | ✅     | Name dialog; trims, rejects empty and duplicate names (case-insensitive) |
| List playlists with song count and total time | ✅     |                                                                          |
| Playlist detail: Play, Shuffle                | ✅     | The whole list becomes the queue                                         |
| Add songs / remove songs                      | ✅     | **Add songs** opens a searchable modal with a toggle per song            |
| Persist across app restarts                   | ✅     | AsyncStorage `@grooveroom/playlists`                                     |
| Rename a playlist                             | ❌     | `renamePlaylist` exists in `LibraryContext`; no button calls it          |
| Delete a playlist                             | ❌     | `deletePlaylist` exists in `LibraryContext`; no button calls it          |
| Back up playlists to Supabase                 | ❌     | Table exists; no app code writes to it (see 6.2)                         |

### 5.5 Account

| Feature                           | Status | Details                                                                                            |
| --------------------------------- | ------ | -------------------------------------------------------------------------------------------------- |
| Create account (email + password) | ✅     | Password: 8+ characters, at least one letter and one number; confirm-password must match           |
| Sign in                           | ✅     |                                                                                                    |
| Sign out                          | ✅     |                                                                                                    |
| Session restored after restart    | ✅     | Stored in AsyncStorage by `supabase-js`; auto-refresh pauses when the app is in the background     |
| Use the app with no account       | ✅     | "Continue without an account"                                                                      |
| Works with no Supabase configured | ✅     | Account screen says sign-in is unavailable                                                         |
| Password reset                    | ❌     | Deferred                                                                                           |
| Google sign-in                    | ❌     | Dropped by vote                                                                                    |
| What an account unlocks           | ❌     | **Nothing yet.** Signing in only changes the account icon, because playlist backup is not wired up |

### 5.6 Credits (legal)

| Feature                            | Status | Details                                                              |
| ---------------------------------- | ------ | -------------------------------------------------------------------- |
| Per-track Creative Commons licence | ✅     | Read from the API (for example "CC BY-NC-ND 3.0"), not typed by hand |
| Link to each track on Jamendo      | ✅     | Tap a row to open the track's page                                   |
| Failure and empty states           | ✅     |                                                                      |

### 5.7 For you

❌ **Placeholder.** The tab exists and shows "Suggestions are coming". The design (rule-based suggestions from play history) is in `ARCHITECTURE.md` B4, which marks it **not implemented**.

---

## 6. Backend and database

There is no custom server. The app talks directly to two hosted services and to the phone's own storage.

### 6.1 Jamendo (music)

**File:** `src/services/jamendo.ts`

| Setting          | Value                                                           |
| ---------------- | --------------------------------------------------------------- |
| Endpoint         | `https://api.jamendo.com/v3.0/tracks/`                          |
| Credential       | `EXPO_PUBLIC_JAMENDO_CLIENT_ID` (a read-only public client ID)  |
| Number of tracks | 60                                                              |
| Audio format     | `mp31` (96 kbps MP3 stream)                                     |
| Order            | `popularity_total`                                              |
| Downloads        | `audiodownload_allowed=false` (streaming only)                  |
| Artwork size     | 300                                                             |
| Timeout          | 15 seconds                                                      |
| Caching          | In memory for the session only. Jamendo forbids offline storage |

**Behaviours worth knowing**

- Jamendo answers **HTTP 200 even when a request fails**, so the code checks `headers.status === "success"` in the JSON.
- Tracks with no `id` or no audio URL are dropped.
- A missing album becomes `"Single"`; artwork uses `album_image` then `image`.
- Failures become a `JamendoError` with a message safe to show: missing client ID, can't reach the service, error status, unreadable response, request refused.
- `loadCatalog(force)` returns the cached catalogue unless `force` is true.
- `medialibrary.ts` is a thin layer over it: `loadCatalogSongs`, `loadTrackCredits`, `loadCatalogWithCredits`, plus an empty `SAMPLE_SONGS` fallback.
- ⚠ Rate limit: the previous version of this README stated 35,000 requests per month on a free client ID. That figure was not re-checked against Jamendo's documentation.

### 6.2 Supabase (accounts)

**Files:** `src/lib/supabase.ts`, `src/context/AuthContext.tsx`, `src/schemas/auth.ts`, `supabase/schema.sql`

**Client.** `createClient(url, anonKey, …)` with AsyncStorage as the session store, `autoRefreshToken: true`, `persistSession: true`, `detectSessionInUrl: false`. An `AppState` listener starts auto-refresh when the app is active and stops it in the background. With no env vars the exported client is `null` and a console warning is printed.

**`useAuth()` returns** `{ loading, user: { id, email } | null, signIn, signUp, signOut }`.

**Security choices**

- Wrong email and unknown email both return **"Wrong email or password."** so the form cannot be used to find out which addresses have accounts.
- Sign-up errors do not say whether an email is already registered.
- Other friendly messages: no network ("Can't reach the server…"), HTTP 429 ("Too many attempts…"), `weak_password` ("Choose a stronger password.").
- The code **relies on "Confirm email" being switched off** in Supabase: `signUp` is treated as signed-in immediately. If someone turns confirmation on, sign-up will not log the user in.
- Only the **anon (public) key** is used. The service-role key must never be added to the app.

**Zod rules (`src/schemas/auth.ts`)**

```ts
signInSchema; // email: trimmed, valid · password: not empty
signUpSchema; // password: 8+ chars, has a letter, has a number
// confirmPassword must equal password (error shown on confirmPassword)
```

### 6.3 Database schema

**File:** `supabase/schema.sql` (run it once in the Supabase SQL editor)

```sql
-- public.playlists
id          uuid        primary key default gen_random_uuid()
user_id     uuid        not null default auth.uid()
                        references auth.users on delete cascade
name        text        check (char_length(name) between 1 and 60)
songs       jsonb       default '[]'      -- [{ title, artist, durationMs }]
updated_at  timestamptz default now()
unique (user_id, name)
```

Row-level security is enabled with four policies (select, insert, update, delete), all `to authenticated` and all `using ((select auth.uid()) = user_id)`.

`songs` stores `{ title, artist, durationMs }` instead of ids so a restored playlist can be matched back to tracks even if Jamendo's ids change. That match is lossy by design.

> ⚠ **The table is not used by the app.** `LibraryContext.persistPlaylists` contains `TODO(Adrian): call Ebube's backupPlaylists(next, songs) once src/services/playlistBackup.ts is merged`. That file does not exist. Whether the table has been created in the team's live Supabase project cannot be seen from the repository.

### 6.4 On-device storage (AsyncStorage)

| Key                        | Content                                         | Owner file                           |
| -------------------------- | ----------------------------------------------- | ------------------------------------ |
| `@grooveroom/playlists`    | `Playlist[]`                                    | `services/storage.ts`                |
| `@grooveroom/play-history` | `{ songId, playedAt }[]`, newest first, max 200 | `services/storage.ts`                |
| `@grooveroom/favourites`   | `string[]` of song ids                          | `components/player/useFavourites.ts` |
| Supabase session key       | Managed by `supabase-js`                        | `lib/supabase.ts`                    |

Reading is defensive: `isPlaylist` and `isPlayHistoryEntry` validators drop malformed entries instead of crashing.

### 6.5 Data model (`src/types/index.ts`)

```ts
type Song = {
  id: string;
  uri: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  artworkUri?: string;
};
type Playlist = {
  id: string;
  name: string;
  songIds: string[];
  updatedAt: string; /* ISO-8601 */
};
type RepeatMode = "off" | "all" | "one";
type PlayHistoryEntry = { songId: string; playedAt: string /* ISO-8601 */ };
type TrackCredit = { songId: string; licence: string; source: string };
type LibraryPermission = "undetermined" | "granted" | "denied"; // leftover from the local-files design; always "granted" now
```

```mermaid
erDiagram
    USER ||--o{ PLAYLIST : "owns (Supabase, unused)"
    PLAYLIST }o--o{ SONG : "songIds on device"
    SONG ||--o| TRACK_CREDIT : "credited by"
    SONG ||--o{ PLAY_HISTORY_ENTRY : "played as"
    SONG {
        string id
        string uri
        string title
        string artist
        string album
        number durationMs
        string artworkUri
    }
    PLAYLIST {
        string id
        string name
        string_list songIds
    }
    TRACK_CREDIT {
        string songId
        string licence
        string source
    }
```

---

## 7. Frontend implementation

### 7.1 Routing (Expo Router)

File-based routes live in `src/app/`. `typedRoutes` is on, so `router.push("/credits")` is type-checked.

| Route file             | Screen                | Presentation                 |
| ---------------------- | --------------------- | ---------------------------- |
| `(tabs)/index.tsx`     | Library               | Tab                          |
| `(tabs)/search.tsx`    | Search                | Tab                          |
| `(tabs)/for-you.tsx`   | For you (placeholder) | Tab                          |
| `(tabs)/playlists.tsx` | Playlists             | Tab                          |
| `now-playing.tsx`      | Now playing           | Full-screen modal, slides up |
| `sign-in.tsx`          | Account               | Modal with header "Account"  |
| `playlist/[id].tsx`    | Playlist or album     | Stack                        |
| `credits.tsx`          | Music credits         | Stack                        |
| `queue.tsx`            | Queue (placeholder)   | Stack                        |

The tab bar is a custom `TabBarWithMiniPlayer`: the `MiniPlayer` is drawn above the standard `BottomTabBar`, so every tab screen ends above both. Android's back button on a tab goes to Library, then leaves the app (`backBehavior="firstRoute"`). Tab icons are outlined when inactive and filled when active.

### 7.2 State management

| Context          | Hook                  | Holds                                                                                      | Key actions                                                                                                                                                     |
| ---------------- | --------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AuthContext`    | `useAuth()`           | `loading`, `user`                                                                          | `signIn`, `signUp`, `signOut`                                                                                                                                   |
| `LibraryContext` | `useLibrary()`        | `songs`, `playlists`, `playHistory`, `loading`, `error`, `permission`                      | `refresh`, `createPlaylist`, `renamePlaylist`, `deletePlaylist`, `addSongs`, `removeSongFromPlaylist`, `logPlay`                                                |
| `PlayerContext`  | `usePlayer()`         | `current`, `queue`, `index`, `upNext`, `isPlaying`, `shuffle`, `repeat`, `volume`, `error` | `playSongs`, `togglePlay`, `next`, `previous`, `seekTo`, `toggleShuffle`, `cycleRepeat`, `setVolume`, `removeUpNext`, `moveUpNext`, `clearUpNext`, `clearError` |
| (same file)      | `usePlayerProgress()` | `positionMs`, `durationMs`                                                                 | Updated about twice a second                                                                                                                                    |

Playlist rules in `LibraryContext`: names are trimmed, must be non-empty, and must be unique ignoring case. Every change is saved to AsyncStorage straight away.

### 7.3 Theme and design system (`src/theme`)

A warm "record shop" dark theme.

| Role                           | Hex                             | Used for                                   |
| ------------------------------ | ------------------------------- | ------------------------------------------ |
| `background`                   | `#14110F`                       | Screens                                    |
| `surface` / `surfaceRaised`    | `#1E1A17` / `#2A2420`           | Cards, turntable plinth                    |
| `tabBar`                       | `#0E0C0B`                       | Tab bar                                    |
| `border`                       | `#3A322C`                       | Dividers                                   |
| `text` / `textMuted`           | `#F4EDE2` / `#A99D8E`           | Text                                       |
| `accent`                       | `#F2A33A`                       | Active tab, primary buttons, seek progress |
| `recordLabel`                  | `#D9553C`                       | Centre of the record, favourite heart      |
| `danger`, `success`, `warning` | `#E5624D`, `#7BC67E`, `#F2C94C` | Status                                     |
| `onAccent`                     | `#14110F`                       | Text on accent colours                     |

Typography: **Space Grotesk Bold** for titles; **Inter** Regular, Medium and SemiBold for everything else. Spacing scale 4/8/12/16/20/24; radii 8/12/16/20 and a pill; minimum touch target 48; tab bar 68 plus the safe-area inset; mini player 64.

Reusable UI: `AppText` (variants: display, title, heading, body, bodyStrong, button, small, time), `Button`, `Chip`, `EmptyState`, `IconButton`, `ListRow`, `LoadingState`, `ScreenContainer`. Library components: `AlbumCard`, `ArtworkTile` (falls back to a coloured tile chosen by hashing the album name), `SongRow`, `AddSongsModal`, `CreatePlaylistDialog`.

### 7.4 Notable component details

- **Turntable** (`Turntable.tsx`): Reanimated shared values. The record rotates with `withRepeat(withTiming(...))` at constant speed and resumes from its current angle. The tone arm moves 28° onto the record when playing.
- **Slider** (`Slider.tsx`): a custom component used for both seeking and volume. It uses React Native responder props rather than `PanResponder`, because the React Compiler reported ref access during render with `PanResponder`.
- **SeekBar**: shows the drag position while the finger is down and only seeks on release.
- **AuthForm**: React Hook Form with `zodResolver`; separate views for sign in, create account and signed in.

### 7.5 Accessibility

Interactive elements carry `accessibilityLabel`, and many carry `accessibilityHint` and `accessibilityRole` (buttons, rows, cards). The loading skeleton announces itself as busy. Touch targets follow the 48 px rule from the theme. No screen-reader testing has been done (⚠ Unverified).

### 7.6 Platform notes

| Topic             | iOS                                                              | Android                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Silent switch     | `playsInSilentMode: true`, so music plays with the switch on     | n/a                                                                                                                                                         |
| Background audio  | Needs a development build                                        | Needs a development build; audio may stop after about 3 minutes in the background without a media notification (per Expo docs, quoted in `ARCHITECTURE.md`) |
| Local music files | Not readable by third-party apps, which is why music is streamed | n/a                                                                                                                                                         |
| Icon              | `assets/expo.icon`                                               | Adaptive icon, background `#E6F4FE`                                                                                                                         |
| Predictive back   | n/a                                                              | Disabled (`predictiveBackGestureEnabled: false`)                                                                                                            |
| Orientation       | Portrait only                                                    | Portrait only                                                                                                                                               |
| Appearance        | `userInterfaceStyle: automatic`, but the app draws a dark theme  | Same                                                                                                                                                        |

---

## 8. Environment and configuration

### 8.1 Environment variables

Copy `.env.example` to `.env`. **`.env` is git-ignored. Never commit it.**

| Variable                        | Required | Read by               | Meaning                                                                                    |
| ------------------------------- | -------- | --------------------- | ------------------------------------------------------------------------------------------ |
| `EXPO_PUBLIC_JAMENDO_CLIENT_ID` | **Yes**  | `services/jamendo.ts` | Jamendo read-only client ID. Without it the app shows "missing client ID" and has no music |
| `EXPO_PUBLIC_SUPABASE_URL`      | No       | `lib/supabase.ts`     | Project URL                                                                                |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | No       | `lib/supabase.ts`     | Supabase **anon / publishable** key                                                        |
| `EXPO_PUBLIC_AUTH_REQUIRED`     | No       | `.env.example` only   | Template default `false`. ⚠ Nothing in `src/` reads it                                     |
| `EXPO_PUBLIC_GOOGLE_SIGNIN`     | No       | `.env.example` only   | Template default `false`. ⚠ Nothing in `src/` reads it                                     |

> **Security rule.** Anything named `EXPO_PUBLIC_*` is compiled into the app bundle and can be read by anyone who has the app. Only put public, client-safe values there. **Never** add the Supabase `service_role` / secret key or the Jamendo client **secret**. Row-level security is what protects user data, not hiding the anon key.

After changing `.env`, restart with a cleared cache: `npx expo start -c`.

### 8.2 `app.json`

| Setting                                | Value                                      |
| -------------------------------------- | ------------------------------------------ |
| `name`, `slug`                         | `GrooveRoom`                               |
| `scheme`                               | `grooveroom`                               |
| `orientation`                          | `portrait`                                 |
| `userInterfaceStyle`                   | `automatic`                                |
| `ios.icon`                             | `./assets/expo.icon`                       |
| `android.adaptiveIcon.backgroundColor` | `#E6F4FE`                                  |
| `android.predictiveBackGestureEnabled` | `false`                                    |
| `web.output`                           | `static`                                   |
| `experiments`                          | `typedRoutes: true`, `reactCompiler: true` |

Plugins: `expo-router`; `expo-splash-screen` (background `#208AEF`); `expo-audio` (`enableBackgroundPlayback: true`, `microphonePermission: false`, `recordAudioAndroid: false`); `expo-asset`.

No bundle identifier or Android package name is set in `app.json`, and no EAS project ID. See [section 11](#11-deployment).

### 8.3 Other configuration

| File                  | Notes                                                                                                 |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| `tsconfig.json`       | Extends `expo/tsconfig.base`; `strict: true`; aliases `@/*` → `src/*` (and `@/assets/*` → `assets/*`) |
| `eslint.config.js`    | Flat config using `eslint-config-expo`                                                                |
| `.gitignore`          | Ignores `.env`, `.env*.local`, `/ios`, `/android`, `.expo/`, `dist/`, `expo-env.d.ts`, `example`      |
| `package.json` `main` | `expo-router/entry`                                                                                   |

### 8.4 Supabase dashboard settings the code depends on

| Setting                            | Value                    | Why                                                |
| ---------------------------------- | ------------------------ | -------------------------------------------------- |
| Authentication → Providers → Email | Enabled                  | Sign-in method                                     |
| Authentication → Confirm email     | **Off**                  | `signUp` assumes the user is signed in immediately |
| Row-level security on `playlists`  | On (set by `schema.sql`) | Protects each user's rows                          |

---

## 9. Installation and setup

### 9.1 Prerequisites

| Need                | Detail                                                                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Node.js             | **22.13 or newer**, or 24.3+, or 26+ (existing README requirement; the checks in section 10 were run on Node 22.23.5 / npm 10.9.9) |
| Git                 | To clone the repo                                                                                                                  |
| A phone             | Android or iPhone with **Expo Go** from the store. The store version must match **SDK 58**                                         |
| A Jamendo client ID | Free, see 9.3                                                                                                                      |
| Same Wi-Fi          | Phone and computer on one network, or use `--tunnel`                                                                               |
| Supabase project    | Optional                                                                                                                           |

No Android Studio or Xcode is needed for the Expo Go route.

### 9.2 Install

```bash
git clone https://github.com/MrAzuka/GrooveRoom.git
cd GrooveRoom
npm install        # npm ci also works and uses package-lock.json exactly
```

If you pull a commit that changes `package-lock.json` (for example the SDK 58 upgrade), run `npm install` again.

### 9.3 Get a Jamendo client ID

1. Register at <https://devportal.jamendo.com>.
2. Create an application and copy its **client ID** (not the secret).
3. Put it in `.env`.

### 9.4 Create `.env`

```bash
cp .env.example .env          # macOS / Linux / Git Bash
copy .env.example .env        # Windows cmd
Copy-Item .env.example .env   # Windows PowerShell
```

Edit `.env`:

```ini
EXPO_PUBLIC_JAMENDO_CLIENT_ID=<your jamendo client id>
EXPO_PUBLIC_SUPABASE_URL=            # optional
EXPO_PUBLIC_SUPABASE_ANON_KEY=       # optional, anon/publishable key only
EXPO_PUBLIC_AUTH_REQUIRED=false
EXPO_PUBLIC_GOOGLE_SIGNIN=false
```

### 9.5 (Optional) Set up Supabase

1. Create a project at <https://supabase.com>.
2. SQL editor → paste and run `supabase/schema.sql`.
3. Authentication → Providers → enable **Email**.
4. Authentication → turn **Confirm email OFF**.
5. Copy the project URL and the **anon** key into `.env`.
6. Create your own test account inside the app. **Do not commit test credentials.**

Check the policy works: an unauthenticated `GET /rest/v1/playlists` with only the anon key should return `[]`.

### 9.6 Run

```bash
npx expo start            # QR code; scan with Expo Go (Android) or Camera (iPhone)
npx expo start --tunnel   # use if the phone cannot reach your computer
npx expo start -c         # clear the Metro cache (after changing .env)
npx expo start --android  # open on an Android emulator (needs Android Studio)
npx expo start --ios      # iOS Simulator, macOS only
```

> **Windows:** if the phone times out, set your Wi-Fi network profile to **Private**. Windows Firewall blocks Node on Public networks and silently drops the connection.

### 9.7 npm scripts

| Script                            | Runs                                       | Notes                                                                                      |
| --------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `npm start`                       | `expo start`                               |                                                                                            |
| `npm run android` / `ios` / `web` | `expo start --android` / `--ios` / `--web` | `web` is not a supported target (see 12.3)                                                 |
| `npm run lint`                    | `expo lint`                                |                                                                                            |
| `npm run reset-project`           | `node ./scripts/reset-project.js`          | ⚠ **Do not run.** It moves `src/` and `scripts/` into `example/` and recreates a blank app |

There is **no `test` script**.

### 9.8 Troubleshooting

| Symptom                                                 | Likely cause and fix                                                           |
| ------------------------------------------------------- | ------------------------------------------------------------------------------ |
| "Project is incompatible with this version of Expo Go"  | Your Expo Go is not SDK 58. Update Expo Go, or check you are on current `main` |
| Phone times out on QR scan                              | Windows network set to Public (see note above), or use `--tunnel`              |
| Library shows an error about the client ID              | `EXPO_PUBLIC_JAMENDO_CLIENT_ID` missing; add it and restart with `-c`          |
| Library shows "can't reach"                             | No internet. The catalogue is streamed and is not stored offline               |
| A song says "can't be played"                           | Its stream URL failed to load (dead link or no signal). Try another track      |
| "Sign-in is unavailable on this device right now."      | Supabase env vars are not set                                                  |
| Sign-up does not sign you in                            | "Confirm email" is on in Supabase; turn it off                                 |
| Lock-screen controls missing, audio stops in background | Expected in Expo Go. Needs a development build                                 |
| Changes to `.env` ignored                               | Restart with `npx expo start -c`                                               |

---

## 10. Testing and validation

### 10.1 Automated tests

**None exist.** There is no test runner, no `*.test.*` file and no `test` script. `ARCHITECTURE.md` records that Jest and React Native Testing Library were planned (tests for queue, shuffle and repeat in A7 to A9) but were never installed.

Good first candidates, because they are pure logic: `src/utils/search.ts` (`searchLibrary`, `normalize`), the playlist rules in `LibraryContext`, queue/shuffle/repeat in `PlayerContext`, `licenceNameFromUrl` and `toSong` in `jamendo.ts`, and the Zod schemas.

### 10.2 Checks run for this README

Run on a fresh clone of `main` (commit `38a58cb`) on Node 22.23.5.

| Check                             | Command                                             | Result                                                                                                                                                                                                                                                            |
| --------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Install from lockfile             | `npm ci`                                            | ✅ 819 packages installed                                                                                                                                                                                                                                         |
| Type check                        | `npx tsc --noEmit`                                  | ✅ no errors                                                                                                                                                                                                                                                      |
| Lint                              | `npx expo lint`                                     | ✅ no warnings or errors reported                                                                                                                                                                                                                                 |
| Production bundle, both platforms | `npx expo export --platform android --platform ios` | ✅ Hermes bytecode built for iOS (about 6 MB) and Android (about 6.2 MB)                                                                                                                                                                                          |
| Project health                    | `npx expo-doctor`                                   | 🟡 18 of 20 passed. The 2 failures are the **Expo config schema** check and the **React Native Directory** check; both need internet access to Expo's servers, which the sandbox blocked. `ARCHITECTURE.md` (A11) reports 20 of 20 passing on the team's machines |

Commands to repeat them:

```bash
npm ci
npx tsc --noEmit
npx expo lint
npx expo-doctor
npx expo export --platform android --platform ios --output-dir /tmp/export-check
```

### 10.3 Manual testing

The repository does not contain a test plan, device list or test results. The following is what the repository and `ARCHITECTURE.md` themselves say:

- Sophia's commit message (1 Dec) says she tested the playback buttons with an uncommitted developer test screen.
- `ARCHITECTURE.md` marks background playback and authentication as **"not yet verified on a device"**, and says no development build has been made.
- The SDK 58 upgrade was made so the project would open in Expo Go on an iPhone.

### 10.4 What could not be verified

| Item                                                                         | Why                                                                       |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| The app running on a phone or emulator                                       | No device in the documentation sandbox                                    |
| Live Jamendo responses (60 tracks, streaming, artwork)                       | The sandbox could not reach Jamendo. The code path was read, not executed |
| Live Supabase project (table created? Email provider on? Confirm email off?) | No credentials, and none should be shared                                 |
| Background playback, lock-screen controls, Bluetooth and headphone behaviour | Need a development build on a real phone                                  |
| Behaviour on Android in practice                                             | Only an Android-compatible bundle build was checked                       |
| Screen-reader behaviour                                                      | Not tested                                                                |
| Whether unused packages can be removed                                       | Not tried                                                                 |

### 10.5 Suggested test checklist for a new developer

1. Fresh install, `.env` with only the Jamendo ID: Library loads 60 tracks, no account needed.
2. Tap a song: Now playing opens, record spins, audio plays. Pause, seek, next, previous.
3. Shuffle on, then start a different album; turn shuffle off and check the order returns.
4. Repeat: off → all → one; let a song finish each time.
5. Turn on airplane mode, tap a song: expect the dismissible error banner.
6. Search `beyonce`-style accent-insensitive queries; try multi-word queries; try each filter.
7. Create a playlist, add songs, force-quit the app, reopen: playlist is still there.
8. Create a duplicate playlist name with different capitalisation: expect an error.
9. Credits: every row opens a Jamendo page.
10. With Supabase configured: sign up, force-quit, reopen (still signed in), sign out. Wrong password and unknown email give the same message.
11. With no Supabase variables: Account screen says sign-in is unavailable and the rest of the app still works.
12. Development build only: lock the screen for more than 5 minutes while playing; check the lock-screen controls.

---

## 11. Deployment

**There is no deployment pipeline.** The repository has no `eas.json`, no CI workflow, no store configuration and no `bundleIdentifier` / `android.package`. The app is a course project and, per the course rules, is not published to a store. The only way it is run today is through **Expo Go** during development.

What exists, and what each route would need:

| Route                                                             | Status        | What is needed                                                                                                                                                                                 |
| ----------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Expo Go** (current)                                             | ✅            | Nothing beyond section 9. Background playback and lock-screen controls do not work here                                                                                                        |
| **Development build** (needed to demonstrate background playback) | ❌ not built  | `npx expo run:android` locally (needs Android Studio), or `eas build --profile development` (needs `eas.json`, an Expo account, and for iPhone an Apple Developer membership at 99 USD a year) |
| **Android APK / AAB**                                             | ❌            | Add an Android `package` to `app.json`, create `eas.json`, run `eas build -p android`                                                                                                          |
| **iOS TestFlight / App Store**                                    | ❌            | Apple Developer membership, a `bundleIdentifier`, signing through EAS                                                                                                                          |
| **Over-the-air updates**                                          | ❌            | `eas update` after EAS is configured                                                                                                                                                           |
| **Static web export**                                             | Not supported | `app.json` has `web.output: static`, but nothing in the app has been designed or checked for web, and `expo-audio` lock-screen support is native-only                                          |

Before any real release:

- Move the Jamendo client ID to a build-time secret store appropriate for EAS and confirm Jamendo's terms allow the intended distribution.
- Confirm the Supabase "Confirm email" setting and add a password reset flow.
- Review Jamendo's non-commercial licence terms: the credits screen shows "CC BY-NC-ND" style licences, which restrict commercial use. The app is free and ad-free for this reason.
- Replace the template icon and splash images (`assets/images` still contains Expo template images).

---

## 12. Current project status

Snapshot of `main` at commit `38a58cb` (4 Dec 2026).

### 12.1 Completed

- ✅ Expo SDK 58 project, TypeScript strict, Expo Router, React Compiler; type check and lint clean; both platform bundles build
- ✅ Four-tab shell, mini player on every tab, Now playing modal, dark theme and shared UI kit
- ✅ Streamed catalogue of 60 tracks from Jamendo with timeouts, user-safe errors and a session cache
- ✅ Library (albums, songs, artists, recently played), Search (ranked, accent-insensitive, filters)
- ✅ Playback: play, pause, seek, next, previous, shuffle, repeat, volume, error banner, play history
- ✅ Turntable animation, custom seek and volume sliders
- ✅ Playlists: create, list, add and remove songs, play, shuffle, persisted on device
- ✅ Credits screen with licence and link for every track
- ✅ Optional Supabase email and password account with session restore, generic error messages and Zod validation
- ✅ Supabase `playlists` table with row-level security (SQL written)
- ✅ Architecture decision records (`architecture/ARCHITECTURE.md`)

### 12.2 Partially completed

| Item                 | What works                              | What is missing                                                                         |
| -------------------- | --------------------------------------- | --------------------------------------------------------------------------------------- |
| Account              | Sign up, sign in, sign out, restore     | Unlocks nothing; no password reset; ⚠ not verified against the live project on a device |
| Playlist backup      | Table and RLS written                   | App never writes to it (`playlistBackup.ts` does not exist)                             |
| Playlist management  | Create, add, remove                     | Rename and delete exist in state, no UI                                                 |
| Queue                | Data and actions in `PlayerContext`     | Screen is a placeholder; full version is on the unmerged `playback/queue` branch        |
| Favourites           | Heart on Now playing, saved             | No screen lists favourites                                                              |
| Background playback  | Configured in `app.json` and `audio.ts` | ⚠ Never verified; needs a development build                                             |
| Lock-screen controls | Code written (skipped in Expo Go)       | ⚠ Never verified                                                                        |
| Search               | Works on the 60 loaded tracks           | Does not query Jamendo for other tracks                                                 |

### 12.3 Known issues and limitations

| #   | Issue                                                                                                                                                                                                                                           | Impact                                                                     |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1   | Needs internet to play anything. Jamendo's terms forbid offline storage                                                                                                                                                                         | No offline listening                                                       |
| 2   | Only 60 tracks (the most popular on Jamendo), fixed at load                                                                                                                                                                                     | Small library, no paging or refresh button other than "Try again" on error |
| 3   | A signed-in account has no visible benefit yet                                                                                                                                                                                                  | Confusing for users                                                        |
| 4   | "Confirm email" must be off in Supabase                                                                                                                                                                                                         | Sign-up flow breaks if turned on                                           |
| 5   | `LibraryPermission` / `permission` in the library code is a leftover from the local-files design and is always `"granted"`. The Library screen still contains a "denied" empty state ("groove-room can't see your music") that can never appear | Dead code and an outdated message                                          |
| 6   | The Library "no songs" message says "Add audio tracks to your library", which refers to the old local design                                                                                                                                    | Misleading wording                                                         |
| 7   | `.env.example` lists `EXPO_PUBLIC_AUTH_REQUIRED` and `EXPO_PUBLIC_GOOGLE_SIGNIN`, which nothing reads                                                                                                                                           | Misleading config                                                          |
| 8   | Android may stop background audio after about 3 minutes without a media notification                                                                                                                                                            | Per Expo docs; unverified here                                             |
| 9   | Audio stops on headphone or Bluetooth disconnect and does not resume                                                                                                                                                                            | Per `ARCHITECTURE.md` B1                                                   |
| 10  | The web target is not supported or tested                                                                                                                                                                                                       | `npm run web` may start but is not a goal                                  |
| 11  | No automated tests                                                                                                                                                                                                                              | Regressions are caught only by hand                                        |
| 12  | Several installed packages are not imported (see section 2)                                                                                                                                                                                     | Larger install than needed                                                 |

### 12.4 Documentation and housekeeping issues

- **`SCOPE-CHANGES.md` is stale.** The committed version still says tracks are bundled in the app and still contains "CONFIRM" placeholder lines. Replace it with the final version that describes Jamendo streaming.
- **`architecture/ARCHITECTURE.md`** is dated 3 Dec and says the SDK 58 vote is still needed (A11), that the Queue is a placeholder, and that background playback is unverified. Update it once those change. Section 3 says the slider uses `PanResponder`; the code comment says it now uses responder props.
- **`architecture/architecture-b-sections.md`** is the superseded October draft (seven tables, AI playlists, bundled music). Keep it as history or delete it, but do not treat it as current.
- **`scripts/reset-project.js`** and the `reset-project` npm script are Expo template leftovers that can wipe `src/`. Consider deleting both.
- **`assets/images`** still contains Expo template images (`react-logo*.png`, `expo-badge*.png`, `tutorial-web.png`, `expo-logo.png`) that no screen shown in this document uses.

### 12.5 Outstanding work (suggested order)

1. **Update `SCOPE-CHANGES.md`** to match what was built (course deliverable).
2. **Rebase and merge `playback/queue`** so the Queue screen is real, and wire it to `removeUpNext`, `moveUpNext` and `clearUpNext`.
3. **Add rename and delete** buttons for playlists (the context functions already exist).
4. **Build `src/services/playlistBackup.ts`** and call it from `persistPlaylists`, so an account does something. Decide the conflict rule (device wins, per `ARCHITECTURE.md` B2).
5. **Create a development build** and test background playback and lock-screen controls on a real phone for more than 5 minutes (B1's "done when").
6. **Add Jest and React Native Testing Library**, starting with `utils/search.ts`, queue/shuffle/repeat and `jamendo.ts` mapping.
7. **Implement For you** (rule-based suggestions from play history, B4) or formally record it as out of scope.
8. **Clean up** the dead "permission denied" UI, the outdated empty-state wording, the unused env variables, the template script and images.
9. **Add a favourites view**, and password reset.
10. **Add `eas.json`, bundle identifiers and CI** if the app will ever be distributed.

---

## 13. Team, licensing and credits

### Team (SAIT CPRG 303)

| Member                     | GitHub commits as        | Area                                                                                         |
| -------------------------- | ------------------------ | -------------------------------------------------------------------------------------------- |
| David Azuka                | `Azuka Olisemelie David` | Project board lead; navigation, Search, theme, UI kit, merges                                |
| Sophia Perez               | `Sophia`                 | Playback and audio; repository setup; dependencies; Architecture A                           |
| Adrian Lexter Paule        | `LexterP-SAIT`           | Library, Playlists, storage and data contracts                                               |
| Ebube Okutalukwe (Vincent) | `EBUBE VINCENT`          | Authentication, database, Jamendo integration, SDK 58 upgrade, credits screen, documentation |

Ownership is also written at the top of most source files as `(owner: Name)`.

### Working agreement

One branch per task, pull request into `main`, a teammate reviews. Any change to an architecture decision goes through a pull request and updates `ARCHITECTURE.md` with the reason.

### Music

All music is streamed from [Jamendo](https://www.jamendo.com) under the Creative Commons licence shown for each track on the in-app **Credits** screen. Artists remain the owners of their work. Jamendo's API terms require crediting the artists, crediting Jamendo, and linking back to each track's Jamendo page; the Credits screen does this.

### Code licence

The repository's `LICENSE` file is the **MIT licence with the copyright line "2015-present 650 Industries, Inc. (aka Expo)"**, which came with the Expo template. ⚠ Confirm with the team whether the project should carry its own copyright holder before sharing the code outside the course.

### Related documents

- [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md): decision records A1 to A11 and B1 to B4
- [`AGENTS.md`](AGENTS.md): Expo-specific guidance for AI coding assistants
- [`supabase/schema.sql`](supabase/schema.sql): database schema
- [Expo docs for SDK 58](https://docs.expo.dev/versions/v58.0.0/)
