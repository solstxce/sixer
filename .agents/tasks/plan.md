# Plan: Cricket Tracker App — Full Feature Overhaul

## Objective

Transform the existing IPL Batsman Tracker into a fully-featured **Cricket Tracker** app with match history, Firebase cloud sync, GitHub releases auto-update, proper app icon, and comprehensive cricket tracking capabilities.

## Requirements Snapshot

- **R1:** App must be a general **Cricket Tracker**, not IPL-specific.
- **R2:** Track **matches** with full scorecards (batting & bowling innings, teams, results).
- **R3:** Maintain **match history** — browsable list of past matches with stats.
- **R4:** **Firebase Firestore sync** for cloud data persistence (URL/config to be provided later).
- **R5:** **Auto app update** via GitHub releases — check for newer APK, download, and launch installer.
- **R6:** **Proper app icon** — cricket-themed custom icon.
- **R7:** Multiple screens with clean navigation: Home Dashboard, Matches, Match Detail, Players, Player Detail, Settings.

## Scope

- Rebuild the app architecture with proper multi-screen navigation (stack + tabs).
- Data models: Team, Player, Match, BattingInnings, BowlingInnings.
- Firebase Firestore integration as a sync layer (configurable, works offline-first).
- GitHub releases-based auto-update module.
- Custom app icon generation.
- Dark cricket-themed UI with vector icons throughout.
- Fully local APK build.

## Assumptions and Constraints

- Expo SDK 56 with prebuild (native Android project already generated).
- Firebase services: Firestore, Auth (optional), Storage (optional).
- GitHub repo for releases: user will provide or a placeholder will be used.
- Firebase config URL: user will provide later; app uses a config file with placeholders.
- Auto-update uses GitHub Releases API (public repos).
- State management: React Context/useReducer.
- All data syncs to Firebase when available; works offline with local state.

## Risks and Areas Requiring Care

- **APK installation on Android 10+** — requires `content://` URIs with FileProvider or SAF. Must handle this correctly.
- **Firebase config injection** — must support hot-reload of config after user provides URL.
- **GitHub rate limiting** — unauthenticated API has 60 req/hr limit.
- **Large APK size** — 81MB currently; may need splits or bundle optimizations.
- **Offline-first sync** — need to handle conflict resolution when reconnecting.

## Core Concepts

### Data Models
```
Team        { id, name, logo? }
Player      { id, name, teamId, battingStyle, bowlingStyle? }
Match       { id, date, location, teamAId, teamBId, result, status }
Innings     { id, matchId, battingTeamId, bowlingTeamId, totalRuns, wickets, overs }
BattingInnings { id, inningsId, playerId, runs, balls, fours, sixes, dismissal, strikeRate }
BowlingInnings { id, inningsId, playerId, overs, maidens, runsConceded, wickets, economy }
```

### Screen Map
```
Tab Navigator
├── Home (Dashboard) — recent matches, quick stats, season summary
├── Matches (Stack)
│   ├── MatchList — all matches with filters
│   ├── MatchDetail — scorecard, innings tabs, batting/bowling cards
│   └── NewMatch — create match form
├── Players (Stack)
│   ├── PlayerList — all players with career stats
│   └── PlayerDetail — full stats, match-by-match breakdown
└── Settings
    ├── Firebase config input
    ├── GitHub release check
    ├── About / Version info
    └── Check for updates button
```

### Auto-Update Flow
```
App Launch → Check GitHub Releases API → Compare version
  → If newer: Show dialog → Download APK (expo-file-system)
  → Launch installer (expo-intent-launcher / FileProvider)
  → Monitor install result
```

### Firebase Sync Architecture
```
Local State (Context)
    ↕ (sync engine)
Firebase Firestore
    - Offline persistence enabled
    - Sync on mutation + periodic sync
    - Conflict: last-write-wins with server timestamps
```

## Sub-Tasks

### Sub-Task 1: Restructure navigation and screen architecture

- **Status:** Pending
- **Objective:** Replace the current 2-tab setup with a full navigation structure: bottom tabs (Home, Matches, Players, Settings) with nested stack navigators where needed.
- **Related Requirements:** R1, R7
- **Dependencies and Preconditions:** Existing project scaffolding.
- **In Scope for This Sub-Task:**
  - Create `src/navigation/AppNavigator.js` with bottom tabs: Home, Matches, Players, Settings.
  - Create stack navigators for Matches (MatchList → MatchDetail, NewMatch) and Players (PlayerList → PlayerDetail).
  - Create placeholder screens for each route (minimal "Screen Name" views with dark theme).
  - Wire up `App.js` with the new navigator structure.
  - Update icons: MaterialCommunityIcons `home`, `format-list-bulleted` (matches), `account-group` (players), `cog` (settings).
- **Out of Scope for This Sub-Task:** Screen content, business logic, data models.
- **Acceptance Criteria:**
  - 4 bottom tabs visible and navigable.
  - Stack navigation works within Matches and Players tabs.
  - All placeholders render with dark theme.
- **Done When:** Navigation structure is complete and all routes render placeholders.

### Sub-Task 2: Create data models and central store

- **Status:** Pending
- **Objective:** Define all data models (Team, Player, Match, Innings, BattingInnings, BowlingInnings) and build a central state store with Context + useReducer.
- **Related Requirements:** R1, R2, R3
- **Dependencies and Preconditions:** Sub-Task 1 directory structure exists.
- **In Scope for This Sub-Task:**
  - Create `src/data/models.js` — factory functions for each model with default values and validation.
  - Create `src/context/AppContext.js` — global state with reducer covering all CRUD operations.
  - Actions: `ADD_MATCH`, `UPDATE_MATCH`, `DELETE_MATCH`, `ADD_PLAYER`, `UPDATE_PLAYER`, `ADD_BATTING_INNINGS`, `ADD_BOWLING_INNINGS`, etc.
  - Seed data: 2 teams with 6 players each, 3 sample matches with full innings data.
  - Export `AppProvider` and `useApp()` hook.
- **Out of Scope for This Sub-Task:** Firebase integration, UI components.
- **Acceptance Criteria:**
  - All data models defined with proper default values.
  - Context provides all CRUD actions.
  - Seed data loads and is accessible via `useApp()`.
  - Computed stats (strike rate, economy, averages) derive correctly.
- **Done When:** State management is fully functional with seed data.

### Sub-Task 3: Build Home Dashboard screen

- **Status:** Pending
- **Objective:** Build a rich home screen with season overview, recent matches summary, top batsmen/bowlers quick stats, and quick actions.
- **Related Requirements:** R1, R2, R3, R7
- **Dependencies and Preconditions:** Sub-Task 1 (navigation), Sub-Task 2 (data store).
- **In Scope for This Sub-Task:**
  - Replace `src/screens/HomeScreen.js` with a proper dashboard.
  - Summary cards: Total matches, total runs scored, total sixes, total wickets.
  - "Recent Matches" horizontal scrollable list (3 latest matches).
  - "Top Batsmen" section (top 3 by runs).
  - "Top Bowlers" section (top 3 by wickets).
  - Quick action button: "Start New Match" floating.
  - Styled with theme, dark cricket look, icons throughout.
- **Out of Scope for This Sub-Task:** Deep linking, widgets.
- **Acceptance Criteria:**
  - Dashboard shows aggregated stats from seed/real data.
  - Recent matches list scrolls horizontally.
  - Top batsmen/bowlers sections populate correctly.
  - "Start New Match" navigates to NewMatch screen.
- **Done When:** Home screen is a fully functional dashboard.

### Sub-Task 4: Build Match List and Match Detail screens

- **Status:** Pending
- **Objective:** Build the Matches tab with a list of all matches and a detail screen showing full scorecard with batting and bowling innings.
- **Related Requirements:** R1, R2, R3, R7
- **Dependencies and Preconditions:** Sub-Task 1 (navigation), Sub-Task 2 (data store).
- **In Scope for This Sub-Task:**
  - `src/screens/MatchListScreen.js` — FlatList of match cards showing date, teams, result, key stats. Search/filter by team or date.
  - `src/screens/MatchDetailScreen.js` — Full scorecard with tabs: "Batting" and "Bowling" for each team. Each batting entry: player, runs, balls, 4s, 6s, SR, dismissal. Each bowling entry: player, overs, maidens, runs, wickets, economy.
  - `src/screens/NewMatchScreen.js` — Form to create new match with teams, date, location.
  - `src/components/MatchCard.js` — Reusable match summary card component.
  - `src/components/BattingEntry.js` — Single batting performance row.
  - `src/components/BowlingEntry.js` — Single bowling performance row.
- **Out of Scope for This Sub-Task:** Live scoring, ball-by-ball.
- **Acceptance Criteria:**
  - Match list renders all matches from store.
  - Tapping a match opens full scorecard.
  - Batting and bowling stats display correctly.
  - New match creation form adds to store and navigates to detail.
- **Done When:** Full match management flow works end-to-end.

### Sub-Task 5: Build Player List and Player Detail screens

- **Status:** Pending
- **Objective:** Build the Players tab with a list of all players and a detail screen showing career stats.
- **Related Requirements:** R1, R2, R3, R7
- **Dependencies and Preconditions:** Sub-Task 1 (navigation), Sub-Task 2 (data store).
- **In Scope for This Sub-Task:**
  - `src/screens/PlayerListScreen.js` — FlatList of players with search, sort by runs/wickets/matches.
  - `src/screens/PlayerDetailScreen.js` — Full career stats: matches played, total runs, average, strike rate, centuries, half-centuries, highest score, total wickets, best bowling, economy. Match-by-match breakdown list.
  - `src/components/PlayerCard.js` (update existing) — Player summary card.
- **Out of Scope for This Sub-Task:** Player photos, comparison tools.
- **Acceptance Criteria:**
  - Player list shows all players with key stats.
  - Search filters players by name.
  - Player detail shows comprehensive career stats.
  - Match-by-match breakdown lists all innings chronologically.
- **Done When:** Player management and statistics flow works end-to-end.

### Sub-Task 6: Settings screen with Firebase config and About

- **Status:** Pending
- **Objective:** Build the Settings screen with Firebase configuration input, GitHub repo URL config, app version info, and manual update check.
- **Related Requirements:** R4, R5, R7
- **Dependencies and Preconditions:** Sub-Task 1 (navigation).
- **In Scope for This Sub-Task:**
  - `src/screens/SettingsScreen.js` — Settings form.
  - Firebase config section: text inputs for API key, project ID, database URL. Saved to AsyncStorage.
  - GitHub releases section: text input for repo URL (e.g., `owner/repo`), "Check for Updates" button.
  - About section: app version (from `app.json`), build number.
  - Theme toggle (stretch goal).
- **Out of Scope for This Sub-Task:** Actual Firebase SDK integration (Sub-Task 7), actual update mechanism (Sub-Task 8).
- **Acceptance Criteria:**
  - All input fields render and persist to AsyncStorage.
  - "Check for Updates" button triggers the update check flow.
  - Version info displays correctly.
- **Done When:** Settings screen is functional and persists configuration.

### Sub-Task 7: Firebase Firestore sync layer

- **Status:** Pending
- **Objective:** Integrate Firebase Firestore with offline persistence as the cloud sync backend for the app.
- **Related Requirements:** R4
- **Dependencies and Preconditions:** Sub-Task 2 (data store), Sub-Task 6 (settings for config).
- **In Scope for This Sub-Task:**
  - Install `firebase` package: `npx expo install firebase`.
  - Create `src/services/firebase.js` — Firebase initialization module that reads config from AsyncStorage and initializes Firebase app instance.
  - Create `src/services/sync.js` — Sync engine that:
    - Watches local state changes and pushes to Firestore.
    - Listens to Firestore collection changes and merges into local state.
    - Uses Firestore offline persistence.
    - Batches writes for performance.
  - The sync engine is **graceful** — if Firebase is not configured, the app works fully offline.
  - Auto-initializes when config is saved in Settings.
- **Out of Scope for This Sub-Task:** Firebase Auth, Firebase Storage, complex conflict resolution.
- **Acceptance Criteria:**
  - Firebase initializes when config is provided.
  - Data syncs bidirectionally between local state and Firestore.
  - App works fully offline when Firebase is not configured.
  - Collections organized as: `matches/{matchId}`, `players/{playerId}`, `batting/{inningsId}`, `bowling/{inningsId}`.
- **Done When:** Sync engine is operational and data persists across app restarts via Firestore.

### Sub-Task 8: GitHub releases auto-update module

- **Status:** Pending
- **Objective:** Build a self-update mechanism that checks GitHub releases for a newer APK, downloads it, and launches the Android package installer.
- **Related Requirements:** R5
- **Dependencies and Preconditions:** Sub-Task 6 (settings for repo URL).
- **In Scope for This Sub-Task:**
  - Create `src/services/updater.js` — Update service module.
  - On app launch (or manual check): fetch `${GITHUB_API}/repos/${owner}/${repo}/releases/latest`.
  - Parse response: compare `tag_name` (e.g., `v1.2.0`) with current app version (`expo-constants` `expoConfig.version`).
  - If newer: show update dialog with release notes, "Download" and "Later" buttons.
  - Download APK using `expo-file-system` to app cache directory.
  - Verify download (check file exists, basic integrity).
  - Launch APK installer using `expo-intent-launcher` with `ACTION_VIEW` and `application/vnd.android.package-archive` MIME type.
  - For Android 10+: use FileProvider URI via `react-native`'s `Share` or `Linking` with content:// URI.
  - Handle edge cases: no internet, download failure, cancelled download, already latest version.
  - `src/screens/SettingsScreen.js` update: show latest available version, download progress indicator.
- **Out of Scope for This Sub-Task:** Delta updates, in-app patch updates, iOS update mechanism.
- **Acceptance Criteria:**
  - App checks for updates on launch silently.
  - Manual "Check for Updates" button works in Settings.
  - If update available: dialog shows, download starts, progress visible.
  - After download: APK installer launches.
  - If already latest: toast/message "You're on the latest version".
  - Graceful handling of all error states.
- **Cautionary Points (Risks & Edge Cases):**
  - Android 10+ scoped storage: must use `FileProvider` or `MediaStore` to share APK with installer.
  - GitHub API rate limit: 60 unauthenticated requests/hour.
  - Large APK download (80+ MB) — show progress, handle interruptions.
  - App version comparison: semver comparison, not string comparison.
- **Implementation Suggestions:**
  - Use `expo-constants` for current app version.
  - Use `expo-file-system` (`FileSystem.downloadAsync`) for download with progress callback.
  - Use `expo-intent-launcher` (`IntentLauncher.startActivityAsync`) to open the APK.
  - For FileProvider: configure `android/app/src/main/AndroidManifest.xml` to add FileProvider if needed, or use `expo-file-system`'s cache directory URI.
  - Semver comparison: use a simple semver compare utility (or `semver` npm package).
- **Testing Suggestions:**
  - Test with a mock GitHub API response.
  - Test download with a small test file.
  - Test installer launch.
  - Test all error states.

### Sub-Task 9: Custom app icon and branding

- **Status:** Pending
- **Objective:** Create a professional cricket-themed app icon and update app.json with proper branding.
- **Related Requirements:** R6
- **Dependencies and Preconditions:** Existing project.
- **In Scope for This Sub-Task:**
  - Generate a cricket-themed icon: cricket bat and ball on a dark background with gold accents.
  - Use ImageMagick or similar tool to create PNG icons at required sizes (48, 72, 96, 144, 192, 512).
  - Update `app.json` with correct icon paths, app name "Cricket Tracker".
  - Update Android `android/app/src/main/res/mipmap-*` icon directories.
  - Set `android:icon` and `android:roundIcon` in `AndroidManifest.xml`.
- **Out of Scope for This Sub-Task:** iOS icons (planned but secondary).
- **Acceptance Criteria:**
  - Custom icon appears on app launcher after build.
  - Icon is cricket-themed, professional quality.
  - All required sizes are generated.
- **Done When:** App launches with custom icon.

### Sub-Task 10: Final integration, rebuild APK, and verification

- **Status:** Pending
- **Objective:** Integrate all components, rebuild the APK, install on device, and verify all features work end-to-end.
- **Related Requirements:** R1-R7
- **Dependencies and Preconditions:** All sub-tasks 1-9 complete.
- **In Scope for This Sub-Task:**
  - Verify all screens render and navigate correctly.
  - Verify seed data loads and displays correctly.
  - Verify match creation, edit, delete flow.
  - Verify player stats calculate and display correctly.
  - Verify Firebase sync (when configured) works.
  - Verify update check mechanism (when configured) works.
  - Rebuild APK with `./gradlew assembleRelease`.
  - Install via `adb install`.
  - Final smoke test on device.
- **Out of Scope for This Sub-Task:** Play Store submission, extensive QA.
- **Acceptance Criteria:**
  - Clean build with no errors.
  - APK installs and runs on device.
  - All navigation and features function.
- **Done When:** Fully functional APK is installed on device.

## Final Integration & Verification

- **System-Wide Test:**
  1. Launch app → Dashboard shows aggregated stats.
  2. Navigate to Matches → See seed matches, tap to view scorecard.
  3. Create new match → Fill form → Appears in list.
  4. Navigate to Players → See player list, tap for career stats.
  5. Settings → Configure Firebase (if URL provided), check for updates.
  6. Rebuild and install final APK.
- **Completion Checklist:**
  - [ ] Multi-screen navigation works.
  - [ ] Data models and state store functional.
  - [ ] Dashboard, Matches, Players, Settings screens built.
  - [ ] Firebase sync layer operational (graceful without config).
  - [ ] Auto-update module checks GitHub and can install APK.
  - [ ] Custom app icon shows on launcher.
  - [ ] APK builds, installs, and runs cleanly.

## Open Questions

1. **GitHub repo URL?** What is the GitHub `owner/repo` for releases? If not provided, I'll use a placeholder.
2. **Firebase config?** User said "I'll give it later" — the Settings screen will have input fields ready.
3. **App name?** Using "Cricket Tracker" for now. Confirm?
4. **Auto-update frequency?** On every launch? Or only manual? Default: on launch + manual button.
