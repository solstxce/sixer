# Code Review Summary

**Scope**: Sixer Cricket Tracker app source review against `.agents/tasks/plan.md` and the supplied automated audit findings.  
**Overall risk**: High  
**Verdict**: Request changes

## Findings

### [P0] Blocking

- **Computed views ignore user-created and synced state**
  - **Location**: `src/context/AppContext.js:238-335`
  - **Why it matters**: Core app screens are driven by `getPlayerStats()`, `getMatchSummary()`, and `getDashboardStats()`. These helpers read `SEED_BATTING`, `SEED_BOWLING`, `SEED_INNINGS`, and `SEED_MATCHES` instead of the reducer state, so data added through the app or loaded from Firebase never appears in dashboards, scorecards, player stats, or recent matches.
  - **Evidence**: `NewMatchScreen` calls `addMatch()` (`src/screens/NewMatchScreen.js:25-30`), which appends to `state.matches`, but `getDashboardStats()` still returns `totalMatches: SEED_MATCHES.length` and `recentMatches` from `SEED_MATCHES` (`src/context/AppContext.js:324-334`). `getMatchSummary()` also looks up only `SEED_MATCHES` (`src/context/AppContext.js:271-277`), so a newly-created match can exist in `matches` while its detail screen receives `summary === null` and renders “Match not found”.
  - **Fix**: Rewrite all computed helpers to derive from `state.matches`, `state.innings`, `state.battingInnings`, and `state.bowlingInnings`. Add regression tests or component smoke tests proving that after `addMatch`, `addBatting`, `addBowling`, and `loadState`, the dashboard, match detail, and player detail values update. While changing this, compute `matchesPlayed` from both batting and bowling match IDs so bowling-only players are counted.

### [P1] High

- **Match detail conditionally calls hooks and both detail screens crash on missing params**
  - **Location**: `src/screens/MatchDetailScreen.js:10-26`; `src/screens/PlayerDetailScreen.js:46`
  - **Why it matters**: `route.params` can be absent during deep links, state restoration, tests, or incorrect navigation. The current destructuring throws before either screen can render its fallback. `MatchDetailScreen` also calls `useState` only after an early return, which can trigger React’s “Rendered more hooks than during the previous render” error if the same screen instance transitions from a missing summary/match to a valid one.
  - **Evidence**: `const { matchId } = route.params` and `const { playerId } = route.params` dereference `undefined`. In `MatchDetailScreen`, the component can return at `src/screens/MatchDetailScreen.js:16-22` before reaching `useState` at `src/screens/MatchDetailScreen.js:24-26`.
  - **Fix**: Use guarded params (`const matchId = route.params?.matchId`) and render the fallback when missing. Move hooks above conditional returns so they run on every render; for match innings selection, initialize with `null` and use an effect or memoized fallback to choose the first available innings when `summary` changes.

- **Firebase sync is not bidirectional or real-time**
  - **Location**: `App.js:8-16`; `src/services/sync.js:12-45`, `src/services/sync.js:51-58`
  - **Why it matters**: The plan requires Firestore sync that watches local state, pushes mutations, listens to remote changes, and works offline-first. Current code only does a one-time pull during initialization. Local CRUD actions never push to Firestore, and remote snapshot updates never update local state, so configured sync silently loses the main promised behavior.
  - **Evidence**: `App.js` passes `null` as the second argument to `initializeSync(loadState, null)`. `initializeSync()` stores `currentDispatch` but never uses it, and its `subscribeToAll()` callback only logs item counts (`src/services/sync.js:40-45`). `pushUpdate()` and `pushDelete()` are exported but are not called anywhere in `src/`, so reducer mutations remain local.
  - **Fix**: Wire reducer actions or action wrappers to `pushToFirestore`/`deleteFromFirestore` after successful local mutations. In snapshot callbacks, dispatch a collection-level merge or call `loadState()` with the updated collection while preserving other slices. Also initialize/reinitialize sync when Firebase settings are saved instead of requiring an app restart.

- **Auto-update requirement is not actually wired to download or install updates**
  - **Location**: `src/screens/SettingsScreen.js:70-145`; `src/services/updater.js:127-135`; `App.js:11-16`
  - **Why it matters**: Requirement R5 and the plan’s Sub-Task 8 require checking GitHub releases, downloading a newer APK, and launching the installer. The Settings screen checks releases but its download path is a placeholder, and the implemented updater service is unused, so users cannot install updates from the app and there is no launch-time check.
  - **Evidence**: `downloadUpdate()` only shows `Alert.alert('Coming Soon', ...)` (`src/screens/SettingsScreen.js:137-140`). `performUpdate()`, `downloadApk()`, and `installApk()` are exported from `src/services/updater.js` but are not imported by any screen or `App.js`.
  - **Fix**: Use the updater service from Settings and app startup: call `performUpdate(repo, setDownloadProgress)` after user confirmation, surface download/install errors, and run a silent/latest-version check on launch. Validate the APK installer path on Android with the configured FileProvider/content URI flow before marking R5 complete.

- **Generated IDs collide with seeded matches**
  - **Location**: `src/data/models.js:3-6`; `src/context/AppContext.js:31-47`; `src/screens/NewMatchScreen.js:25-30`
  - **Why it matters**: Duplicate IDs cause unstable `FlatList` keys, ambiguous navigation, and possible Firestore document overwrites. After enough user-created records, the app can show or overwrite the wrong seeded match.
  - **Evidence**: `nextId` starts at `100`, while seeded match IDs are `101`, `102`, and `103`. The first new match gets ID `100`; the second gets `101`, colliding with the first seed match. `MatchListScreen` uses `item.id` as the key and navigates by `matchId` (`src/screens/MatchListScreen.js:13-18`, `src/screens/MatchListScreen.js:44`).
  - **Fix**: Replace the global incrementing counter with collision-resistant IDs (`crypto.randomUUID`, Firestore IDs, timestamp+random suffix, or a persisted counter initialized above all existing IDs). Add a duplicate-ID guard in the reducer during development.

- **Economy rates are wrong for partial cricket overs**
  - **Location**: `src/context/AppContext.js:248-265`, `src/context/AppContext.js:309-321`; `src/screens/MatchDetailScreen.js:129-130`; `src/screens/PlayerDetailScreen.js:32-39`; `src/data/models.js:106-108`
  - **Why it matters**: Cricket notation stores `3.3` as 3 overs and 3 balls, not 3.3 decimal overs. Dividing by the raw number understates or overstates economy rates whenever a spell or innings has partial overs.
  - **Evidence**: Seed data contains `overs: 3.3` for Ravindra Jadeja (`src/context/AppContext.js:96`). The UI computes `32 / 3.3 = 9.7`, but 3.3 cricket overs equals 21 balls = 3.5 decimal overs, so the correct economy is `32 / 3.5 = 9.1`.
  - **Fix**: Store balls as an integer, or centralize a helper that converts cricket-over notation to balls/decimal overs before economy calculations. Use the same helper in model utilities, dashboard stats, player stats, match detail, and player detail, and validate that the balls digit is 0-5.

### [P2] Medium

- **Firestore offline persistence uses a web-only IndexedDB API on native**
  - **Location**: `src/services/firebase.js:1-5`, `src/services/firebase.js:40-49`
  - **Why it matters**: The app is an Expo/React Native Android app, but `enableMultiTabIndexedDbPersistence()` is intended for browser IndexedDB multi-tab persistence. The call is inside a `try/catch`, so it is less likely to crash than the automated audit suggested, but offline persistence is not reliably enabled on native and failures other than the two checked codes are silently ignored.
  - **Evidence**: `enableMultiTabIndexedDbPersistence(db)` is imported from `firebase/firestore` and awaited unconditionally after `getFirestore(app)`. The catch block logs only `failed-precondition` and `unimplemented`; other errors are swallowed, then initialization reports success.
  - **Fix**: Gate browser-only persistence with `Platform.OS === 'web'`. For native, use a Firestore persistence approach supported by the selected Firebase SDK/runtime, or explicitly run without persistence and update the Settings/UI copy. Log unexpected persistence errors so misconfiguration is visible.

- **Dashboard stat cards are wider than the available row**
  - **Location**: `src/screens/HomeScreen.js:145-156`
  - **Why it matters**: The summary grid is intended to be two columns, but the width calculation does not account for both the parent horizontal padding and each card’s horizontal margins. On common phone widths, two cards can exceed the available row width, causing wrapping or cramped/overflowing layout.
  - **Evidence**: The parent grid has `padding: spacing.sm` and each card has `marginHorizontal: spacing.xs`, but card width is `(width - spacing.sm * 3) / 2`. Two cards plus margins require `width - 8px`, while the padded container has only `width - 16px` of content space.
  - **Fix**: Use percentage widths such as `width: '46%'`/`flexBasis`, or recalculate with all horizontal padding and margins included, e.g. `(width - parentPadding*2 - cardMargin*4) / 2`.

- **Match creation flow does not meet the planned acceptance criteria**
  - **Location**: `src/screens/NewMatchScreen.js:20-33`; `src/context/AppContext.js:213-216`
  - **Why it matters**: The plan says a new match should be added and then navigate to its detail view. Current code only adds a skeletal upcoming match, shows an alert, and goes back to the list; `addMatch()` does not return the created match ID. Combined with the seed-only summary bug, users cannot immediately view or fill a newly-created scorecard.
  - **Evidence**: `handleSubmit()` calls `addMatch({...})`, ignores any return value, and then calls `navigation.goBack()` (`src/screens/NewMatchScreen.js:25-32`). The context `addMatch` wrapper dispatches but returns nothing (`src/context/AppContext.js:213-216`).
  - **Fix**: Have `addMatch()` create and return the match object/ID, then navigate to `MatchDetail` with that ID. Add the innings/scorecard creation path or clearly mark the form as creating only a scheduled fixture.

### [P3] Low

- **Defensive stats fallbacks can render `undefined` or `NaN`**
  - **Location**: `src/screens/PlayerListScreen.js:29`, `src/screens/PlayerListScreen.js:82`; `src/screens/PlayerDetailScreen.js:103`
  - **Why it matters**: This is not currently easy to reproduce with the seeded helpers because `getPlayerStats()` returns a full object, but partial remote data or a failed stats lookup would surface broken labels such as `undefined matches` or `NaN` boundaries.
  - **Evidence**: `PlayerListItem` receives `stats={playerStatsMap[item.id] || {}}` and renders `stats.matchesPlayed` directly. Player detail renders `stats.totalFours + stats.totalSixes` without nullish defaults.
  - **Fix**: Define a `DEFAULT_PLAYER_STATS` object and/or use nullish coalescing at render sites: `stats.matchesPlayed ?? 0`, `(stats.totalFours ?? 0) + (stats.totalSixes ?? 0)`.

- **Dead and stale UI/theme code remains after the cricket-tracker rewrite**
  - **Location**: `src/components/PlayerCard.js:1-154`; `src/theme/index.js:28-133`
  - **Why it matters**: Unused components and exports make future maintenance harder and preserve old data assumptions (`runs`, `ballsFaced`, `fours`, `sixes`) that no longer match the player model. This increases the chance of accidentally reusing stale code.
  - **Evidence**: `PlayerCard` is not imported anywhere outside its own file. It also imports `typography` but never references it. `shadows` and `sharedStyles` are exported from the theme but not used by the active screens/components.
  - **Fix**: Either delete the unused `PlayerCard` and unused theme exports, or update `PlayerCard` to the new cricket player/stat model and use it from `PlayerListScreen` as planned.

## Automated Audit Validation Notes

- Confirmed: seed constants in computed helpers, conditional hook usage, decimal-over economy bugs, broken real-time sync, missing route-param guards, stale `PlayerCard`, and defensive stats rendering concerns.
- Downgraded: `enableMultiTabIndexedDbPersistence()` is inside a `try/catch`, so this is not clearly a P0 app-crash path, but it still fails the native/offline-first requirement.
- Not reproduced as a visible layout bug: `MatchCard` normalizes the status text with `textTransform: 'uppercase'`, so the source-level `live` vs `Upcoming` capitalization is not currently user-visible.

## Suggested Next Steps

- [ ] Fix the P0/P1 state, sync, hook, ID, update, and economy issues before release.
- [ ] Add reducer/helper tests for computed stats after `addMatch`, `addBatting`, `addBowling`, and `loadState`.
- [ ] Add navigation tests or smoke tests for missing/invalid route params.
- [ ] Validate Firebase sync and update-install flows on a real Android device after fixes.
