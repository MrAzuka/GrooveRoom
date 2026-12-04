# Scope Changes — groove-room (SIDE A)

This document compares the MVP we planned in Phase 2 (project scope, user flows, UI mock-ups) with what is built on `main` for Phase 3, and explains each difference and how the team adapted.

> **Draft status:** lines marked **CONFIRM**

## Summary

The core MVP is a free music player for Android (also running on iOS through Expo). The planned screens are Home, Search, Library, For you, Now Playing, Queue, Playlist detail and Account/sign-in. Most planned features were kept. The changes below are where we simplified, replaced or reduced something, and why.

## Changes

| #   | Planned                                                                 | What we built                                                                                        | Why                                                                                                                                                                                                | How we adapted                                                                                                                                                                                            |
| --- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Play songs from the phone's own music library                           | Play royalty-free tracks bundled with the app (`assets/music/`)                                      | iOS does not let an app read the phone's music library, and the app has to work on both platforms. Bundled tracks also avoid any copyright problem and need no permissions. Team decision, Nov 26. | Songs are described in a bundled catalogue (`src/services/medialibrary.ts`). Search, playlists and playback work on that catalogue. **CONFIRM:** audio files added and every `uri` filled in.             |
| 2   | Android only (Architecture part A)                                      | Android and iOS, built once with Expo                                                                | The team has both Android and iPhone testers.                                                                                                                                                      | Android remains the required target from the project guidelines and is the platform we test the final build on.                                                                                           |
| 3   | Account / sign-in not clearly scoped (an early idea was Google sign-in) | Optional email and password accounts through Supabase. No Google sign-in.                            | Team vote, Nov 26: the app must work fully without an account, and an account only backs up playlists. Google sign-in needs extra setup per platform and was not worth the risk for the deadline.  | The sign-in screen has a "Continue without an account" option. Two flags in `.env` (`EXPO_PUBLIC_AUTH_REQUIRED`, `EXPO_PUBLIC_GOOGLE_SIGNIN`) default to false, so teammates can test without an account. |
| 4   | Playlists backed up to the cloud for signed-in users                    | **CONFIRM:** pick one. Built / reduced to a table in Supabase with no UI / cut.                      | Optional feature. It only went ahead if everything else was working.                                                                                                                               | The `playlists` table and its row-level security rules exist in `supabase/schema.sql`. Playlists always work locally.                                                                                     |
| 5   | For you: suggestions based on listening                                 | **CONFIRM:** pick one. Built as simple suggestions from play history / left as a placeholder screen. | Time. The definition of the suggestion feature was still open, so it was deferred to keep v1 simple.                                                                                               | The tab stays in the navigation so the design is intact.                                                                                                                                                  |
| 6   | Queue screen (view, reorder and remove up next songs)                   | **CONFIRM:** merged into `main` / left as a placeholder.                                             | Written on a separate branch (`playback/queue`) late in the sprint.                                                                                                                                | State the final result here.                                                                                                                                                                              |

## Not changed

- Search across the song catalogue. **CONFIRM:** which fields it covers.
- Library and playlists, stored on the device. **CONFIRM:** which playlist actions work (create, rename, delete, add songs).
- Playback controls (play, pause, next, previous, shuffle, repeat, volume) and background playback. **CONFIRM:** each one works on a phone.
- Screen layout and colours from the UI mock-ups.

## How the team managed scope

- Features were assigned by code area to one owner each (navigation and UI kit, playback, library and playlists, auth and database), so changes were easy to trace.
- Code freeze was Dec 4. Anything not working on Dec 4 was simplified or cut, not rushed in.
- Decisions were recorded in the Project Scope document and the team execution plan, with dates, so the reasons above can be checked.
