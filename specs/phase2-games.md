# Phase 2: games (GAME-01, GAME-02, GAME-03)

## Corrections by the main session

These win over the rest of the plan. Checked against the app at `320dde4e`.

- The prerequisites exist; read them first: `src/helpers/games.ts`, `src/pages/games-page.ts`,
  `bug-hunt-page.ts`, `code-review-page.ts`; fixtures `games`, `bugHunt`, `codeReview`; `'games'` in
  `shell.open`, `shell.link`; `shell.a11yFab`. Names differ from the plan below:
  `startLevel()`, `startFrozen()` and `openBrief()` take no path and return level 1 with its answers;
  `reportBug(level, i)` and `reportIssue(level, i)` (0-based) send the fully right report of B<i+1> or
  I<i+1>; `report(...)` sends any other one; `saved()` is `progressRow()`; `level(id)` is `levelRow`;
  `breakdown(key)` is `breakdownLine`; `send(kind, severity)` fills an open `cr-sheet` (3.3, 3.4);
  `wrongKind(answer, kinds)` takes the `data-key` of every `kinds` locator, read while the sheet is open
  or from a constant list in the spec copied from test-ids.md; `wrongSeverity(answer)`,
  `cleanLine(level)`. All three walked with a stopped clock: 695 points for 2.9.
- Tags go into `tag`, never into the title: `{ tag: ['@REQ-GAME-02'] }`.
- No UI words: 1.2 checks the «нове» tag by its text (the only hook; allowed here), 2.1 reads «−25»
  and «1:30» as numbers; 2.12 and 3.10 check that the dialog is visible, not its sentence.
- Every game scenario is desktop only. 1.3 and 3.4 set the phone with
  `test.use({ device: 'phone', viewport: { width: 390, height: 800 } })` in a `describe`.
- 1.4: `page.setViewportSize`, then `expect.poll(() => games.cardBoxes())`.
- 2.8: the missed and found keys are compared as arrays in data order; 2.4: pick the bug with
  `level.bugs.find((b) => b.targets.length > 1)!`.
- The `Mutant:` lines are for the main session, not steps.
- **The app changed on 2026-12-16 (`330aa55b`): the games work in English.** 1.5 and 1.6 below said the
  opposite and are replaced in `games-hub.spec.ts`: the English rail and «More» sheet open `/en/games`,
  its cards and `/en/bug/signup-form`, `/en/pr/1` open English pages. 2.10 and 3.9 also check that a level
  cleared in Ukrainian is cleared under `/en/`.
- Added after the review: 1.6, the English «Ще» sheet of a phone has no games entry (1.5 sees only
  the desktop rail); 3.4 starts with ↑ (`cr-extend-up`) from the line below the planted one; 2.8, 2.9,
  3.7 and 3.8 check the numbers of the breakdown; 3.7 checks the saved `{ best: 0 }`.

## Application Overview

The Ukrainian site has a games hub `/games` with three cards (bughunt → `/bug`, codereview → `/pr`, sql → `/sql`) and two client-only, full-screen games. Neither game calls the API: levels are a lazy JS chunk, scoring runs in the browser, progress is in localStorage (`qa-hub-bughunt-v1`, `qa-hub-codereview-v1`). Every scenario is a guest in a fresh context (seed `tests/seed.spec.ts`): no accounts, no DB rows, no server clock, safe in parallel.

Scoring (both games, walked live): correct +100, right severity +25, correct right after a correct one +200 instead of +100 (combo), false report −25 and combo off, hint −50 (combo kept), all found adds +2 per second left, final score never below 0.

## Prerequisites

### How the answers reach the test (no clone path, no id table)

The API does not serve the levels (no `bug-hunt` / `code-review` in `$APP_DIR/apps/api/src`), so the ApiClient cannot be the source. They live in `$APP_DIR/packages/content/src/bug-hunt/levels.ts` and `.../code-review/levels.ts`, imported lazily by `apps/web/src/lib/bughunt.ts` / `codereview.ts`, so Vite emits each as `/assets/levels-<hash>.js`, served by the app under test. Verified live on :4273: after `/bug` loads, `(await import(url)).BUG_LEVELS` returns all 20 levels with `bugs[].targets/kind/severity/alsoKinds/alsoSeverities/hint`; after `/pr` loads, `.CODE_LEVELS` returns the 12 levels with `issues[].file/lines/kind/severity/hint/kb`. So the framework reads the answers from the build it is testing: works in CI, not from the DOM, nothing hard-coded. A table of ids in `src/helpers` is NOT needed. Cost: it depends on the chunk name `levels-*.js` and the two export names; if the app renames either, the helper must fail with a message naming that.

`src/helpers/games.ts`

- `openBugLevels(page: Page, path: string): Promise<BugLevelData[]>` and `openCodeLevels(page: Page, path: string): Promise<CodeLevelData[]>`: register `page.waitForResponse(/\/assets\/levels-[^/]+\.js$/)`, then `page.goto(path)`, await the response, `page.evaluate(async ([url, name]) => (await import(url))[name], [res.url(), 'BUG_LEVELS' | 'CODE_LEVELS'])`, parse with a zod schema. Use the response URL, not `performance.getEntriesByType` (page.clock may fake `performance`).
- Types (only what tests read): `BugLevelData { id; n; tier; spec: string[]; screen: {id}[]; console: {id}[]; network: {id}[]; bugs: { id; targets: string[]; kind; alsoKinds?; severity; alsoSeverities?; hint }[] }`; `CodeLevelData { id; n; files: { path; code }[]; issues: { id; file; lines: number[]; kind; alsoKinds?; severity; alsoSeverities?; title; explain; hint; kb?: { href } }[] }`.
- `wrongKind(item, all: readonly string[]): string`: first kind not in `[kind, ...alsoKinds]`; `wrongSeverity(item): string`: first of `low|medium|high|critical` not in `[severity, ...alsoSeverities]`.
- `cleanLine(level: CodeLevelData): { file: string; line: number }`: a non-blank line owned by no issue.
- Level 1 = the entry with `n === 1`. "B1, B2, B3" below = `level.bugs` in data order; "I1…I4" = `level.issues` in data order; a report "of B1" uses `B1.targets[0]`, `B1.kind`, `B1.severity`.

### Timers: page.clock

`page.clock.install({ time: T0 })` before the first `goto`; open the brief and wait for it (the chunk is loaded by then); `page.clock.pauseAt(T0 + 60_000)`; click Start; assert the timer's `data-value` equals the full time; then move only with `page.clock.runFor(ms)`. Both timers are `end = Date.now() + total` plus a 250 ms interval, so with a paused clock the seconds are exact (90 s for bug level 1, 120 s for every PR). Put it in the page objects as `startFrozen(path)`. Not walked by the planner (no tool for page.clock); the thresholds were walked by shifting `Date.now` in the page.

### Page objects and fixtures (`src/pages`, `src/fixtures/index.ts`)

- `Shell`: add `'games'` to `NavTarget` (`nav-games`; on phone `open('games')` already goes through `more-sheet`; not in `RAIL_MORE`).
- `GamesPage` (fixture `games`): `root` = `games-page`; `cards` = `games-card`; `card(key)` = `games-card[data-key]`; `openLink(key)` = `games-open[data-key]`; `goto()`; `cardBoxes(): Promise<{ key: string; x: number; y: number }[]>`.
- `BugHuntPage` (fixture `bugHunt`): locators `list`=`bughunt-list`, `progress`=`bughunt-progress`, `levelRow(id)`=`bughunt-level[data-key]`, `brief`=`bughunt-brief`, `briefSpecLines`=`bughunt-brief-spec` → its listitems, `start`=`bughunt-start`, `play`=`bughunt-play`, `timer`=`bughunt-timer`, `score`=`bughunt-score`, `found`=`bughunt-found`, `combo`=`bughunt-combo`, `hint`=`bughunt-hint`, `markers`=`bughunt-marker`, `sheet`=`bughunt-report`, `sheetTarget`=`bughunt-report-target`, `kinds`=`bughunt-kind`, `kind(k)`, `severity(s)`=`bughunt-severity[data-key]`, `cancel`=`bughunt-cancel`, `submit`=`bughunt-submit`, `toast`=`bughunt-toast`, `close`=`bughunt-close`, `closeDialog`=`bughunt-close-dialog`, `stay`=`bughunt-close-stay`, `exit`=`bughunt-close-exit`, `result`=`bughunt-result`, `resultFound`=`bughunt-result-found`, `resultScore`=`bughunt-result-score`, `breakdownLine(key)`=`bughunt-breakdown` → `[data-key=found|combo|severity|time|false|hints]` (the line keys have no test id; keep the attribute selector inside the page object), `foundBugs`=`bughunt-bug`, `missedBugs`=`bughunt-missed`, `retry`=`bughunt-retry`. Methods: `startLevel(path: string): Promise<BugLevelData>`; `startFrozen(path: string): Promise<BugLevelData>`; `openTarget(level, id: string): Promise<void>` (id in `screen` → `bughunt-node[data-key]`; in `console` → tab `bughunt-tab[data-key=console]`, then `bughunt-console-row[data-key]`; in `network` → tab `network`, `bughunt-network-row[data-key]`, `bughunt-network-report`); `openElement(id: string)` (tab `elements`, `bughunt-elements-row[data-key]`); `report(level, id: string, kind: string, severity: string): Promise<void>` (openTarget, kind, severity, submit, wait until the sheet is gone); `progressRow(): Promise<Record<string, { best: number; completedAt?: string }> | null>` (reads `qa-hub-bughunt-v1`.levels).
- `CodeReviewPage` (fixture `codeReview`): locators `list`=`cr-list`, `progress`=`cr-progress`, `levelRow(id)`=`cr-level[data-key]`, `brief`=`cr-brief`, `briefFiles`=`cr-brief-files`, `briefFile(path)`=`cr-brief-file[data-key]`, `briefCount`=`cr-brief-count`, `start`=`cr-start`, `play`=`cr-play`, `timer`=`cr-timer`, `score`=`cr-score`, `found`=`cr-found`, `combo`=`cr-combo`, `hint`=`cr-hint`, `line(file, n)`=`cr-line[data-key="<file>:<n>"]`, `lineNumber(file, n)`=`cr-line-number` inside it, `comment`=`cr-comment`, `dockLines`=`cr-dock-lines`, `extendDown`=`cr-extend-down`, `dockReport`=`cr-report`, `sheet`=`cr-sheet`, `sheetTitle`=`cr-sheet-title`, `kinds`=`cr-kind`, `kind(k)`, `severity(s)`=`cr-severity[data-key]`, `submit`=`cr-submit`, `toast`=`cr-toast`, `cards`=`cr-card`, `card(id)`=`cr-card[data-key]`, `cardDiff(id)`=`cr-diff` inside, `cardKb(id)`=`cr-kb` inside, `foundLines`=`cr-line[data-state=found]`, `close`=`cr-close`, `closeDialog`=`cr-close-dialog`, `stay`=`cr-close-stay`, `exit`=`cr-close-exit`, `result`=`cr-result`, `resultFound`=`cr-result-found`, `resultScore`=`cr-result-score`, `breakdownLine(key)`=`cr-breakdown` → `[data-key]`, `issues(state: 'found'|'missed')`=`cr-issue[data-state]`. Methods: `startLevel(path): Promise<CodeLevelData>`; `startFrozen(path): Promise<CodeLevelData>`; `openFile(file: string)` (desktop `cr-file[data-key]`); `selectLine(file, n)` (openFile, click `lineNumber`); `report(file: string, line: number, kind: string, severity: string)` (selectLine, `comment`, kind, severity, submit, wait until the sheet is gone); `progressRow()` for `qa-hub-codereview-v1`.
- Shell chrome absence (scenarios 2.1, 3.1) uses existing `shell.sidebar` plus `a11y-fab`; add a locator for the latter if none exists.
- All scenarios run on the desktop project (1280×800, no `@responsive`); 1.3 and 3.4 set a 390 px viewport with `test.use`. No `test.skip` is needed.

## Ambiguities (app vs requirement)

1. **HUNT-001 / CODE-001**: the checklist says the hub card "opens the brief of the next unfinished level". The app opens the level list: `games-open` → `/bug` and `/pr` (`views/Games.tsx` `to`), as test-ids.md "Games hub" says, also when level 1 is already cleared. 1.1 asserts the list. User's decision whether the checklist or the app is wrong.
2. **GAME-001, `/game` and `/game/leaders`**: the checklist says hard load is HTTP 404, then a redirect to `/dash`, "not a not-found screen". Locally `/game` stays on `/game` and renders the not-found screen (`not-found`, «Сторінку не знайдено»); the preview server answers 200. No scenario: it would either fail or lock in behaviour the checklist calls wrong. The 404 status is a property of prod hosting.
3. **CODE-005**: "card and list count it". The hub card has no counter (dashboard cards were removed); only the list counts (`cr-progress`, `cr-level[data-state]`). 3.9 asserts the list. Same for HUNT-005 / 2.10.
4. **HUNT-004 / CODE-004, "+2/s only when all found"**: in a single level the only way to finish without all found is time up, where seconds left = 0, so the "only when all found" condition cannot fail through this UI. 2.9 and 3.8 prove the bonus is added; the condition itself is unit-test territory (`hunt-core.ts` `huntTimeBonus`), or the daily run's lives-out path (HUNT-007, out of scope). Do not write an "absent time line on time up" assertion as proof: it cannot go red.
5. **GAME-008 at 768–900** ("full-width cards below 901"): the plan proves the 1100 boundary (1.4). "Wide rows" vs "full-width cards" is a visual difference inside a stacked layout and is not asserted.
6. `cr-card` is rendered only while its file is open, and the last correct report replaces the play screen with the result: assert a card before switching files and never for the last issue.

## Checklist coverage

| id       | where                                                                                       |
| -------- | ------------------------------------------------------------------------------------------- |
| GAME-001 | 1.2, 1.3 (entry and «нове»), 1.1 (three cards), 1.5 (English); `/game*` clause: Ambiguity 2 |
| GAME-008 | 1.1 (third card → `/sql`), 1.4 (columns)                                                    |
| HUNT-001 | 1.1 (card), 1.5 (`/en/bug*`); "brief of next level": Ambiguity 1                            |
| HUNT-002 | 2.1                                                                                         |
| HUNT-003 | 2.2, 2.3, 2.4                                                                               |
| HUNT-004 | 2.5, 2.6, 2.7, 2.8, 2.9; bonus condition: Ambiguity 4                                       |
| HUNT-005 | 2.10, 2.11, 2.12                                                                            |
| HUNT-006 | no scenario: out of scope by the brief (phone/desktop layout, manual)                       |
| HUNT-007 | no scenario: out of scope by the brief (daily run)                                          |
| HUNT-008 | no scenario: out of scope by the brief (phone tabs); no step here needs it                  |
| CODE-001 | 1.1 (card), 1.5 (`/en/pr*`); "brief of next PR": Ambiguity 1                                |
| CODE-002 | 3.1                                                                                         |
| CODE-003 | 3.2, 3.3 (desktop range), 3.4 (phone dock)                                                  |
| CODE-004 | 3.5, 3.6, 3.7, 3.8                                                                          |
| CODE-005 | 3.9, 3.10                                                                                   |
| CODE-006 | no scenario: out of scope by the brief                                                      |

## API tests

None. The games are client-only: no endpoint, no server rule, no rejection code.

## Ideas (beyond the requirements, the user decides)

- HUNT-006, HUNT-008: phone layout of the hunt (tabs, «Вимоги» sheet). Out of scope; no scenario above needs them.
- HUNT-007: daily run (lives, date-seeded levels, today's best). It is also the only UI path that could prove "no time bonus unless all found" (lives out with seconds left).
- CODE-006: wrapping, bottom sheet vs modal, themes.
- No-leak check (the app's own e2e has one): no bug id appears in any attribute of the play DOM before a report.
- `/pr/999` and `/bug/nope` show the unknown-level screen (`cr-status`, `bughunt-status`).
- A broken `qa-hub-bughunt-v1` value in localStorage falls back to empty progress (unit-tested in the app).

## Test Scenarios

### 1. 1. Games hub (GAME-01) — tests/e2e/games-hub.spec.ts

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 @REQ-GAME-01 each hub card leads to its game

**File:** `tests/e2e/games-hub.spec.ts`

**Steps:**

1.   Fresh guest. Open /games - expect: games-page is visible - expect: games-card data-key values are exactly, in order: bughunt, codereview, sql (test-ids.md 'Games hub' and the walk agree)
2.   Click games-open[data-key=bughunt] - expect: URL path is /bug - expect: bughunt-list is visible
3.   Open /games again and click games-open[data-key=codereview] - expect: URL path is /pr - expect: cr-list is visible
4.   Open /games again and click games-open[data-key=sql] - expect: URL path is /sql (nothing about the practice itself is asserted)
5.   -

    - expect: Mutant: apps/web/src/views/Games.tsx, in `to`: `codereview: '/pr'` -> `codereview: '/bug'`

#### 1.2. 1.2 @REQ-GAME-01 the rail entry opens the hub and drops its «нове» tag for good

**File:** `tests/e2e/games-hub.spec.ts`

**Steps:**

1.   Fresh guest (no qa-hub-games-seen-v1). Open /dash on desktop - expect: nav-games is visible and contains «нове»
2.   shell.open('games') - expect: URL path is /games - expect: games-page is visible - expect: nav-games no longer contains «нове»
3.   Open /dash with a full page load (goto) - expect: nav-games is visible, contains «Ігри» and does not contain «нове»
4.   -

    - expect: Mutant: apps/web/src/lib/games-seen.ts: delete `localStorage.setItem(GAMES_SEEN_KEY, '1')` (tag comes back after the reload)

#### 1.3. 1.3 @REQ-GAME-01 on a phone the hub is reached from the «Ще» sheet

**File:** `tests/e2e/games-hub.spec.ts`

**Steps:**

1.   describe with test.use({ device: 'phone', viewport: { width: 390, height: 800 } }). Fresh guest, open /dash - expect: tabbar is visible and nav-games is not visible before the sheet is opened
2.   shell.open('games') (opens nav-more, then clicks nav-games) - expect: URL path is /games - expect: games-page is visible
3.   -

    - expect: Mutant: apps/web/src/Layout.tsx: delete the sheet's `item('/games', 'games', ...)` entry (line ~1092)

#### 1.4. 1.4 @REQ-GAME-01 three columns from 1100 px, one under another at 1099 px

**File:** `tests/e2e/games-hub.spec.ts`

**Steps:**

1.   Set the viewport to 1100x800, open /games, read games.cardBoxes() - expect: all three cards have the same y - expect: x strictly increases bughunt < codereview < sql
2.   Set the viewport to 1099x800 and poll games.cardBoxes() - expect: all three cards have the same x - expect: y strictly increases bughunt < codereview < sql
3.   -

    - expect: Mutant: apps/web/src/styles/app-codereview.css (~859): `@media (min-width: 1100px)` -> `@media (min-width: 1101px)`

#### 1.5. 1.5 @REQ-GAME-01 the English site has no games section

**File:** `tests/e2e/games-hub.spec.ts`

**Steps:**

1.   test.use({ lang: 'en' }). Open /en/dash on desktop - expect: nav-leaderboard is visible (anchor: the rail is rendered) - expect: nav-games has count 0
2.   Open /en/games - expect: URL path becomes /en/dash
3.   Open /en/bug/signup-form - expect: URL path becomes /en/dash
4.   Open /en/pr/1 - expect: URL path becomes /en/dash
5.   -

    - expect: Mutant: apps/web/src/views/Games.tsx: `if (lang === 'en')` -> `if (false)`

### 2. 2. «Знайди баг» (GAME-02) — tests/e2e/games-bughunt.spec.ts

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2.1 @REQ-GAME-02 level 1 opens by its URL on a full-screen brief (HUNT-002)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   Hard-load /bug/signup-form with openBugLevels; take L = the level with n === 1 - expect: L.id is signup-form (test-ids.md: level 1) - expect: bughunt-brief is visible - expect: bughunt-brief-spec has L.spec.length list items (4)
2.   Read the brief - expect: bughunt-brief contains the bug count 3 and «−25» - expect: bughunt-start contains «1:30» - expect: shell.sidebar and a11y-fab have count 0
3.   -

    - expect: Mutant: packages/shared/src/bug-hunt.ts: `junior: 90` -> `junior: 80` in BUG_TIMER_SECONDS

#### 2.2. 2.2 @REQ-GAME-02 a node, a console row, a request and an Elements row all open the report sheet (HUNT-003)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   Start level 1. bugHunt.openTarget(L, L.screen[0].id) - expect: bughunt-report is visible, bughunt-report-target data-key = that node id - expect: all bughunt-kind have data-state idle, bughunt-severity[data-key=medium] is selected, bughunt-submit is disabled
2.   Click bughunt-cancel, then bugHunt.openTarget(L, L.console[0].id) - expect: bughunt-report-target data-key = L.console[0].id
3.   Click bughunt-cancel, then bugHunt.openTarget(L, L.network[0].id) - expect: bughunt-report-target data-key = L.network[0].id
4.   Click bughunt-cancel, then bugHunt.openElement(L.screen[1].id) - expect: bughunt-report-target data-key = L.screen[1].id
5.   -

    - expect: Mutant: apps/web/src/views/BugPlay.tsx, console row: `onClick={() => tap({ id: r.id, ...})}` -> `onClick={() => {}}`

#### 2.3. 2.3 @REQ-GAME-02 correct reports score +125, then +225 by combo, and get numbered markers (HUNT-003)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   Start level 1 - expect: bughunt-score data-value 0 - expect: bughunt-marker count 0 - expect: bughunt-combo count 0
2.   Report B1 with its kind and severity - expect: bughunt-score data-value 125 - expect: bughunt-found data-value 1 - expect: bughunt-toast data-state found - expect: one bughunt-marker with data-value 1 - expect: bughunt-combo is visible
3.   Report B2 with its kind and severity, right after - expect: bughunt-score data-value 350 (+200 +25) - expect: bughunt-found data-value 2 - expect: markers with data-value 2 are present
4.   -

    - expect: Mutant: packages/shared/src/hunt-core.ts: `(combo ? BUG_SCORE.comboMultiplier : 1)` -> `1`

#### 2.4. 2.4 @REQ-GAME-02 wrong severity earns no bonus, and a second target of a found bug earns nothing (HUNT-003)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   Start level 1. Pick B = the first bug with targets.length >= 2 (email-invalid today). Report B.targets[0] with B.kind and wrongSeverity(B) - expect: bughunt-score data-value 100 - expect: bughunt-toast data-state found
2.   Report B.targets[1] with B.kind and B.severity - expect: bughunt-toast data-state already - expect: bughunt-score stays 100 - expect: bughunt-found stays 1 - expect: bughunt-combo is still visible (an already-found report is not a false one)
3.   -

    - expect: Mutant: packages/shared/src/hunt-core.ts: `(severityOk ? BUG_SCORE.severity : 0)` -> `BUG_SCORE.severity`

#### 2.5. 2.5 @REQ-GAME-02 a wrong kind and a clean target each cost 25, and a false report breaks the combo (HUNT-004)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   Start level 1, report B1 correctly - expect: bughunt-score data-value 125 - expect: bughunt-combo is visible
2.   Report B2.targets[0] with wrongKind(B2) - expect: bughunt-score data-value 100 - expect: bughunt-toast data-state false - expect: bughunt-found stays 1 - expect: bughunt-combo count 0
3.   Report B2 correctly - expect: bughunt-score data-value 225 (+125, no ×2 after a false report)
4.   Report a screen node that is in no bug's targets, with any kind - expect: bughunt-score data-value 200 - expect: bughunt-toast data-state false
5.   -

    - expect: Mutant: packages/shared/src/bug-hunt-engine.ts, false branch of reportBug: `combo: false` -> `combo: state.combo`

#### 2.6. 2.6 @REQ-GAME-02 a hint costs 50 and names the first bug not found yet (HUNT-004)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   Start level 1, report B1 correctly - expect: bughunt-score data-value 125
2.   Click bughunt-hint - expect: bughunt-score data-value 75 - expect: bughunt-toast data-state hint - expect: bughunt-toast contains B2.hint (not B1.hint: B1 is found)
3.   -

    - expect: Mutant: packages/shared/src/hunt-core.ts, firstUnfound: `items.find((i) => !foundIds.includes(i.id))` -> `items[0]`

#### 2.7. 2.7 @REQ-GAME-02 the timer turns low at 19 s, not at 20 s (HUNT-004)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   bugHunt.startFrozen('/bug/signup-form') - expect: bughunt-timer data-value 90, data-state ok
2.   page.clock.runFor(70_000) - expect: bughunt-timer data-value 20, data-state ok
3.   page.clock.runFor(1_000) - expect: bughunt-timer data-value 19, data-state low
4.   -

    - expect: Mutant: apps/web/src/views/BugPlay.tsx: `data-state={left < 20 ? 'low' : 'ok'}` -> `left <= 20`

#### 2.8. 2.8 @REQ-GAME-02 time up opens the result with found and missed bugs, and the score never drops below 0 (HUNT-004)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   startFrozen, report B1 correctly, click bughunt-hint three times - expect: bughunt-score data-value -25 (125 - 150)
2.   page.clock.runFor(89_000) - expect: bughunt-play is still visible, bughunt-timer data-value 1
3.   page.clock.runFor(1_000) - expect: bughunt-result has data-state time - expect: bughunt-result-found data-value 1 - expect: bughunt-bug data-keys are [B1.id] - expect: bughunt-missed data-keys are [B2.id, B3.id]
4.   Read the score and the breakdown - expect: bughunt-result-score data-value 0 - expect: breakdown lines found and hints are present
5.   -

    - expect: Mutant: packages/shared/src/bug-hunt-engine.ts, finishBugRun: `Math.max(0, state.score + timeBonus)` -> `state.score + timeBonus`

#### 2.9. 2.9 @REQ-GAME-02 finding all three ends the level at once with +2 per second left (HUNT-004)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   startFrozen, then page.clock.runFor(30_000) - expect: bughunt-timer data-value 60
2.   Report B1 and B2 correctly - expect: bughunt-found data-value 2, bughunt-play is visible
3.   Report B3 correctly - expect: bughunt-result has data-state all - expect: bughunt-result-found data-value 3 - expect: bughunt-bug count 3, bughunt-missed count 0 - expect: bughunt-result-score data-value 695 (125 + 225 + 225 + 60*2) - expect: breakdown line time contains «+120»
4.   -

    - expect: Mutant: packages/shared/src/bug-hunt-engine.ts, finishBugRun: `huntTimeBonus(all, secondsLeft)` -> `0`

#### 2.10. 2.10 @REQ-GAME-02 a cleared level is still marked done after a reload (HUNT-005)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   Start level 1 and report B1, B2, B3 correctly - expect: bughunt-result has data-state all
2.   Open /bug with a full page load - expect: bughunt-level[data-key=signup-form] has data-state done - expect: bughunt-progress data-value 1 - expect: progressRow()['signup-form'] has a completedAt string and best equal to the score read from bughunt-result-score in step 1
3.   -

    - expect: Mutant: apps/web/src/lib/bughunt.ts, save(): delete `localStorage.setItem(KEY, JSON.stringify(next))`

#### 2.11. 2.11 @REQ-GAME-02 a timed-out run saves its score without clearing the level, and a worse run keeps the old best (HUNT-005)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   startFrozen, report B1 and B2 correctly (350), page.clock.runFor(90_000) - expect: bughunt-result has data-state time - expect: progressRow()['signup-form'] equals { best: 350 } (no completedAt)
2.   Click bughunt-retry, wait for bughunt-play with timer 90, page.clock.runFor(90_000) with no reports - expect: bughunt-result-score data-value 0 - expect: progressRow()['signup-form'].best is still 350
3.   Click bughunt-back - expect: bughunt-level[data-key=signup-form] has data-state new - expect: bughunt-progress data-value 0
4.   -

    - expect: Mutant: apps/web/src/lib/level-progress.ts, withLevelRun: `Math.max(old?.best ?? 0, run.score)` -> `run.score`

#### 2.12. 2.12 @REQ-GAME-02 × asks first: «Лишитись» keeps the run, «Вийти» goes to /bug and saves nothing (HUNT-005)

**File:** `tests/e2e/games-bughunt.spec.ts`

**Steps:**

1.   Start level 1, report B1 correctly, click bughunt-close - expect: bughunt-close-dialog contains «Вийти з гри? Прогрес рівня не збережеться.»
2.   Click bughunt-close-stay - expect: bughunt-close-dialog count 0 - expect: bughunt-play is visible, bughunt-score data-value 125, bughunt-found data-value 1
3.   Click bughunt-close, then bughunt-close-exit - expect: URL path is /bug - expect: bughunt-level[data-key=signup-form] has data-state new - expect: progressRow() is null
4.   -

    - expect: Mutant: apps/web/src/views/BugPlay.tsx: on bughunt-close, `onClick={() => setConfirm(true)}` -> `onClick={onExit}`

### 3. 3. «Рев'ю PR» (GAME-03) — tests/e2e/games-codereview.spec.ts

**Seed:** `tests/seed.spec.ts`

#### 3.1. 3.1 @REQ-GAME-03 the brief of PR 1 lists files and the problem count but not the problems; a slug link moves to /pr/1 (CODE-002)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   Hard-load /pr/1 with openCodeLevels; take L = the level with n === 1 - expect: cr-brief is visible - expect: cr-brief-files data-value = L.files.length and a cr-brief-file row exists per L.files[].path - expect: cr-brief-count data-value = L.issues.length
2.   Read the brief - expect: cr-brief contains none of L.issues[].title - expect: shell.sidebar and a11y-fab have count 0
3.   Open /pr/<L.id> (the slug) - expect: URL path becomes /pr/1 - expect: cr-brief is visible
4.   -

    - expect: Mutant: apps/web/src/views/CodeReview.tsx (~150): `if (old) return <Navigate to={`/pr/${old.n}`} replace />;` -> delete the line

#### 3.2. 3.2 @REQ-GAME-03 a correct report adds the review card under the line; the next one scores by combo without the severity bonus (CODE-003)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   Start PR 1 - expect: cr-score data-value 0 - expect: cr-card count 0 - expect: cr-line[data-state=found] count 0
2.   Report I1 on I1.file, I1.lines[0] with I1.kind and I1.severity - expect: cr-score data-value 125, cr-found data-value 1, cr-toast data-state found, cr-combo visible - expect: cr-line <I1.file>:<I1.lines[0]> has data-state found
3.   Read card(I1.id), with I1.file still open - expect: contains I1.title and I1.explain - expect: cardDiff(I1.id) is visible - expect: cardKb(I1.id) has href = I1.kb.href (I1 has a kb link today)
4.   Report I2 on its file and first line with I2.kind and wrongSeverity(I2) - expect: cr-score data-value 325 (+200, no +25) - expect: cr-found data-value 2
5.   -

    - expect: Mutant: packages/shared/src/code-review-engine.ts, found branch of reportCode: `combo: true` -> `combo: false`

#### 3.3. 3.3 @REQ-GAME-03 on desktop a shift-widened range hits the problem when only one of its lines is planted (CODE-003)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   Start PR 1. From data take I1 (one line, n = I1.lines[0]) and assert line n-1 of I1.file is in no issue. selectLine(I1.file, n-1), then click lineNumber(I1.file, n) with modifiers ['Shift'] - expect: both cr-line rows have data-state selected
2.   Click cr-comment - expect: cr-sheet-title data-value is <n-1>-<n>
3.   Pick I1.kind and I1.severity, click cr-submit - expect: cr-score data-value 125 - expect: card(I1.id) is visible
4.   -

    - expect: Mutant: packages/shared/src/code-review-engine.ts, reportCode: `i.targets.some((t) => picked.includes(t))` -> `picked.every((t) => i.targets.includes(t))`

#### 3.4. 3.4 @REQ-GAME-03 on a phone the dock widens the range up, and down to the planted line (CODE-003)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   describe with test.use({ device: 'phone', viewport: { width: 390, height: 800 } }). Start PR 1; click cr-line <I1.file>:<n-1> (the clean line above I1) - expect: cr-play has data-state phone - expect: cr-dock-lines data-value is <n-1>-<n-1>
2.   Click cr-extend-down - expect: cr-dock-lines data-value is <n-1>-<n>
3.   Click cr-report, pick I1.kind and I1.severity, click cr-submit - expect: cr-score data-value 125 - expect: card(I1.id) is visible
4.   -

    - expect: Mutant: apps/web/src/views/CodePlay.tsx: make the cr-extend-down button's `onClick` a no-op (`() => {}`)

#### 3.5. 3.5 @REQ-GAME-03 a clean line and a wrong kind each cost 25, and a false report breaks the combo (CODE-004)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   Start PR 1, report I1 correctly - expect: cr-score data-value 125, cr-combo visible
2.   Report I2's file and first line with wrongKind(I2) (I2 has alsoKinds: the helper must skip them) - expect: cr-score data-value 100, cr-toast data-state false, cr-found stays 1, cr-combo count 0
3.   Report cleanLine(L) with any kind - expect: cr-score data-value 75, cr-toast data-state false
4.   Report I2 correctly - expect: cr-score data-value 200 (+125, no ×2)
5.   -

    - expect: Mutant: packages/shared/src/code-review-engine.ts, false branch of reportCode: `score: state.score + v.points` -> `score: state.score`

#### 3.6. 3.6 @REQ-GAME-03 a hint costs 50 and names the first problem not found yet (CODE-004)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   Start PR 1, report I1 correctly - expect: cr-score data-value 125
2.   Click cr-hint - expect: cr-score data-value 75 - expect: cr-toast data-state hint and contains I2.hint
3.   -

    - expect: Mutant: packages/shared/src/code-review-engine.ts, takeCodeHint: `state.found.map((f) => f.issueId)` -> `[]`

#### 3.7. 3.7 @REQ-GAME-03 the 2:00 timer turns low at 19 s and ends the level at 0, with found and missed problems and a score not below 0 (CODE-004)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1. codeReview.startFrozen('/pr/1'), report I1 correctly, click cr-hint three times - expect: cr-timer data-value 120, data-state ok - expect: cr-score data-value -25
2. page.clock.runFor(100_000) - expect: cr-timer data-value 20, data-state ok
3. page.clock.runFor(1_000) - expect: cr-timer data-value 19, data-state low
4. page.clock.runFor(18_000) - expect: cr-play is still visible, cr-timer data-value 1
5. page.clock.runFor(1_000) - expect: cr-result has data-state time, cr-result-found data-value 1 - expect: cr-issue[data-state=found] data-keys are [I1.id]; cr-issue[data-state=missed] data-keys are the other issue ids - expect: cr-result-score data-value 0 - expect: Mutant: apps/web/src/views/CodePlay.tsx: `data-state={left < 20 ? 'low' : 'ok'}` -> `left <= 20`

#### 3.8. 3.8 @REQ-GAME-03 finding every problem ends the level at once with +2 per second left (CODE-004)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   startFrozen('/pr/1'), then page.clock.runFor(30_000) - expect: cr-timer data-value 90
2.   Report every issue but the last, in data order, each with its kind and severity - expect: cr-found data-value L.issues.length - 1, cr-play is visible
3.   Report the last issue correctly - expect: cr-result has data-state all, cr-result-found data-value L.issues.length - expect: cr-issue[data-state=missed] count 0 - expect: cr-result-score data-value = 125 + 225*(L.issues.length - 1) + 180 (980 with today's 4 issues) - expect: breakdown line time contains «+180»
4.   -

    - expect: Mutant: packages/shared/src/code-review-engine.ts, finishCodeRun: `huntTimeBonus(all, secondsLeft)` -> `0`

#### 3.9. 3.9 @REQ-GAME-03 a cleared PR is still marked done after a reload (CODE-005)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   Start PR 1 and report every issue correctly - expect: cr-result has data-state all
2.   Open /pr with a full page load - expect: cr-level[data-key=<L.id>] has data-state done - expect: cr-progress data-value 1 - expect: progressRow()[L.id] has a completedAt string and best equal to the score read from cr-result-score in step 1
3.   -

    - expect: Mutant: apps/web/src/lib/codereview.ts: delete the `localStorage.setItem(...)` call that persists `qa-hub-codereview-v1`

#### 3.10. 3.10 @REQ-GAME-03 × asks first: «Лишитись» keeps the run, «Вийти» goes to /pr and saves nothing (CODE-005)

**File:** `tests/e2e/games-codereview.spec.ts`

**Steps:**

1.   Start PR 1, report I1 correctly, click cr-close - expect: cr-close-dialog contains «Вийти з гри? Прогрес рівня не збережеться.»
2.   Click cr-close-stay - expect: cr-close-dialog count 0 - expect: cr-play is visible, cr-score data-value 125, cr-found data-value 1
3.   Click cr-close, then cr-close-exit - expect: URL path is /pr - expect: cr-level[data-key=<L.id>] has data-state new - expect: progressRow() is null
4.   -

    - expect: Mutant: apps/web/src/views/CodePlay.tsx: on cr-close-exit, `onClick={onExit}` -> `onClick={() => setConfirm(false)}`
