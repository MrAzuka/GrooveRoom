# GrooveRoom

A free music player for Android and iOS, built with Expo and React Native.

Team **SIDE A** · SAIT CPRG 303 · Mobile App Development

Find songs and playlists, play them, shuffle, repeat and adjust the volume. Music is
streamed from [Jamendo](https://www.jamendo.com), so every track is Creative Commons
licensed and credited in the app.

---

## Features

- **Library** — browse by album, song or artist, with a recently played shelf
- **Search** — ranked across titles, albums and artists, with filter chips; accent and
  case insensitive, and multi-word queries work
- **Playback** — a turntable Now playing screen with seek, volume, shuffle, repeat
  (off / all / one), next and previous, plus a mini player above the tab bar
- **Playlists** — create, open, add and remove songs; saved on the device
- **Favourites** — kept per song
- **Credits** — every track's artist, Creative Commons licence and a link to its source
- **Account (optional)** — the app works fully signed out; an account exists only to back
  playlists up later

---

## Tech stack

| Layer      | Choice                                                          |
| ---------- | --------------------------------------------------------------- |
| Framework  | Expo SDK 58, React Native 0.88, React 19.3, TypeScript (strict) |
| Navigation | Expo Router (file-based, typed routes)                          |
| Audio      | `expo-audio`, background playback enabled                       |
| Storage    | AsyncStorage for playlists, history and favourites              |
| Music      | Jamendo API v3.0 (read-only)                                    |
| Auth       | Supabase (email and password)                                   |
| Forms      | react-hook-form + zod                                           |

---

## Getting started

### Prerequisites

- **Node.js** 22.13+, 24.3+, or 26+ (odd-numbered releases such as 23 and 25 are not
  supported by Expo SDK 58)
- The **Expo Go** app on your phone
- A Jamendo client ID (free — see below)

> **Expo Go must match the SDK.** Each build of Expo Go supports exactly one Expo SDK
> version, and this project is on **SDK 58**. The current App Store and Play Store builds
> of Expo Go are SDK 58, so they work. If you ever downgrade the project, Expo Go will
> refuse to open it with "Project is incompatible with this version of Expo Go".

### 1. Install

```bash
git clone https://github.com/MrAzuka/GrooveRoom.git
cd GrooveRoom
npm install
```

### 2. Configure environment variables

Copy the example file and fill it in:

```bash
cp .env.example .env
```

| Variable                        | Required | What it is                                                                                 |
| ------------------------------- | -------- | ------------------------------------------------------------------------------------------ |
| `EXPO_PUBLIC_JAMENDO_CLIENT_ID` | **Yes**  | Jamendo API client ID. Without it the library is empty and nothing plays.                  |
| `EXPO_PUBLIC_SUPABASE_URL`      | No       | Supabase project URL. Without it, sign-in is disabled and the rest of the app still works. |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | No       | Supabase public anon key.                                                                  |
| `EXPO_PUBLIC_AUTH_REQUIRED`     | No       | Reserved; the app never requires an account.                                               |
| `EXPO_PUBLIC_GOOGLE_SIGNIN`     | No       | Reserved; Google sign-in was dropped.                                                      |

`.env` is gitignored and must never be committed. Only public, client-safe keys belong
here — `EXPO_PUBLIC_*` values are compiled into the app bundle and are readable by anyone
with the app. The Supabase service-role key and the Jamendo client **secret** are not used
by this project and must never be added.

### 3. Get a Jamendo client ID

1. Register at [devportal.jamendo.com](https://devportal.jamendo.com)
2. Create an application (the default **read-only** plan is all that is needed)
3. Copy the **Client ID** — ignore the Client Secret, it is only for OAuth and must not
   ship in a mobile app
4. Put it in `.env` as `EXPO_PUBLIC_JAMENDO_CLIENT_ID`

Free for non-commercial use, up to 35,000 requests per month.

### 4. Set up Supabase (optional)

Only needed if you want sign-in to work.

1. Create a project at [supabase.com](https://supabase.com)
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor — it creates the
   `playlists` table and four row-level-security policies
3. Under **Authentication → Providers**, enable Email, and turn **Confirm email** off so
   a new account signs in immediately
4. Copy the project URL and the anon/publishable key into `.env`

A shared test account exists for marking. It is **not** in this repo — ask a team member.

### 5. Run it

```bash
npx expo start
```

Scan the QR code with Expo Go. If your phone cannot reach your computer — on campus
Wi-Fi, for example — use a tunnel instead:

```bash
npx expo start --tunnel
```

Add `-c` to clear the Metro cache after changing `.env` or dependencies:

```bash
npx expo start -c
```

> **Windows note:** if the phone times out, check that your network is set to **Private**.
> Windows Firewall blocks Node on Public networks, which silently drops the connection.

---

## Scripts

| Command                  | What it does                       |
| ------------------------ | ---------------------------------- |
| `npm start`              | Start the dev server               |
| `npm run android`        | Start and open on Android          |
| `npm run ios`            | Start and open on iOS              |
| `npm run lint`           | Lint with ESLint                   |
| `npx tsc --noEmit`       | Type-check                         |
| `npx expo-doctor`        | Check dependency and config health |
| `npx expo install --fix` | Fix incompatible package versions  |

Run lint and the type check before opening a pull request.

> Never run `npm run reset-project`. It is a leftover from the Expo template and would
> move the team's source out of `src/`.

---

## Project structure

```text
src/
├─ app/                    Expo Router screens — every file here is a route
│  ├─ _layout.tsx          fonts, splash, providers, root stack
│  ├─ (tabs)/              Library · Search · For you · Playlists
│  ├─ now-playing.tsx      turntable, seek, controls, volume
│  ├─ playlist/[id].tsx    playlist and album detail
│  ├─ credits.tsx          music credits and licences
│  ├─ queue.tsx            up next
│  └─ sign-in.tsx          account
├─ components/             ui/ · player/ · library/ · account/
├─ context/                AuthContext · LibraryContext · PlayerContext
├─ services/               audio · jamendo · medialibrary · storage
├─ lib/supabase.ts         Supabase client (null without .env)
├─ schemas/                zod validation
├─ theme/                  colours, fonts, spacing, typography
├─ types/                  shared data contracts
└─ utils/                  search ranking
```

Keep non-route code out of `src/app/` — every file there becomes a screen. Import from
`src` with the `@/` alias.

---

## Music and licensing

All music is streamed from Jamendo under Creative Commons licences. The in-app **Credits**
screen (info icon on the Library tab) lists every track with its artist, its licence and a
link to its page on Jamendo, as Jamendo's API terms require.

This project is non-commercial, has no ads or purchases, and is not published to any app
store.

---

## Documentation

- [`architecture/ARCHITECTURE.md`](architecture/ARCHITECTURE.md) — the architecture decision
  records: why each framework, library and service was chosen, what was rejected and why.
  Part A covers the framework, navigation and playback; Part B covers hardware, database,
  authentication and AI features.

This README says _how to run_ the project. The architecture document says _why it is built
this way_. Keep the reasoning there rather than duplicating it here, so the two cannot
drift apart.

---

## Known limitations

- **An internet connection is required.** Music is streamed, and Jamendo's terms do not
  permit building offline caching.
- **Background and lock-screen playback do not work in Expo Go.** Those depend on config
  plugin options, which only take effect in a real build. A development build
  (`eas build --profile development`) is needed to test them.
- **Playlist backup to Supabase is not implemented.** An account currently only changes
  the account icon.
- **Renaming and deleting playlists** is implemented in state but has no buttons yet.
- **The Queue screen is a placeholder** showing only a count; the full screen is on an
  unmerged branch.
- **The For you tab is a placeholder.**
- **There are no automated tests.**

---

## Team

| Member              | Area                                        |
| ------------------- | ------------------------------------------- |
| David Azuka         | Navigation, Search, theme, UI kit           |
| Sophia Perez        | Playback, audio service, dependencies       |
| Adrian Lexter Paule | Library, playlists, storage, data contracts |
| Ebube Okutalukwe    | Auth, database, Jamendo integration,        |

Work is done on branches and merged through reviewed pull requests. Change your own files;
anything else goes through the owner.
