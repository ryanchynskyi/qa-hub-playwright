# Phase 3, block "stats": levels, the user's day, the streak and the progress pages

## Application Overview

23 UI scenarios for PROG-01, 04, 05, 06, 07, 08, 09, 10 (app http://localhost:4273, lang uk, timezone Europe/Kyiv from the fixtures). "Guest + clock" means `page.clock.install({ time })` BEFORE the first `goto`; move with `page.clock.fastForward` (fires the app's 60 s timers) or `page.clock.setSystemTime` + a new `goto`. Guest seeding: `goto('dash')`, wait for `dashboard.root`, then `seedGuest`, then a full load. Accounts come from the `user` fixture, are filled through `api.importProgress` / `api.rateCard`, and are signed in with `signIn` BEFORE the first goto. Tests run on the desktop project except 9.5.

## Corrections by the main session

Checked against the app's code (cbe39410). These win over the rest of the plan.

**Prerequisites as built** (names differ from the plan in places; read the files):

- `StatsPage` (`stats` fixture, src/pages/stats-page.ts): `medal(topicId)`, `weakOption(chapterId)`,
  `weekDay(date)`, `achievement(id)` for one row, `descriptions`. `goto(tab)` waits for `data-tab`.
- `seedGuest(page, parts)` in guest-storage.ts, `xpAtLevel(level)` in helpers/xp.ts. `xpToNext` is
  private: it is `xpAtLevel(level + 1) - xpAtLevel(level)`.
- src/helpers/stats.ts: `quizChapters(catalog, min)`, `results(questionIds, right, wrong)`,
  `importResults(api, token, results)`. Finished runs of an account: `importRuns` (helpers/runs.ts,
  `daysAgo: 1`), not a hand-written `attempts` object. Both are separate imports; that works.
- Topic and section ids of scenarios 7.x and 8.1: `singleSectionTopics(catalog)` (helpers/runs.ts),
  which gives `{ topicId, sectionId }`; do not hard-code the plan's ids. `sql` stays as the quiz section.
- `shell.level`, `shell.sheetLinks` (links of the "Ще" sheet in order), `quiz.exit`,
  `whyPanel.topic(topicId)`, `profile.chartDay(date)`, `profile.chartRows`.
- Lists: compare `attrs(locator, 'data-key')` / `attrs(locator, 'data-value')` (helpers/locators.ts)
  inside `expect.poll(...)`.

**All scenarios:**

- Leave the full-screen quiz through `quiz.exit` (it goes to /dash) or a `goto`: the frame covers the rail.
- A guest has no level, XP or streak in the top bar; those checks need an account.
- Midnight tests start at 23:55, not 23:59, and move with `page.clock.fastForward('06:00')` (six
  minutes): a slow page load must not cross midnight by itself.
- "No reload" is proved by `markLoad(page)` (src/helpers/reload.ts), not by `performance.timeOrigin`.
- No content counts: K, N, the number of achievements come from the catalog or from the page itself
  (`counter` `data-total` = number of rows).

**By scenario:**

- 1.1: one test per row. Rows are `[level, rank, next rank]` for levels 2, 3, 7, 13, 20, 30, each
  checked at `xpAtLevel(level)` (level, rank, XP into the level 0, bar 0, XP left = the whole next
  step), plus the XP just below it in the same test (level - 1, XP left 1). Do not assert the bar just
  below a level: the app rounds it to 100 %. Level 2 must also pin the literal 100
  (`expect(xpAtLevel(2)).toBe(100)`), level 3 the literal 364. Step 3 (tiles, XP-004) is a test of its own.
- 2.2: compare whole tasks (`id`, `type`, `params`, `target`); `GuestTask` has them.
- 3.1: guest toast has no number; assert only that it is visible.
- 3.2: `kb.gotoTopic('sql')` shows the first article of the first chapter, and that counts as read.
- 4.1: `importRuns(... { sectionId: 'sql', daysAgo: 1, n: 10, y: 5 })`.
- 4.2: take the 19 junior questions from sections other than `sql` (`importResults`), so the answered
  question is new and pays 5, 10 or 15. The streak toast is asserted with `toContainText('10')`, and the sum is
  95 + gain + 10; right after the answer, the toast lives 4 s. One answer cannot complete a daily task.
- 5.1: use a topic from `singleSectionTopics` that has recall cards; home tiles need a finished run,
  else the home is the start checklist.
- 5.2: six topics from `singleSectionTopics`; the numbers of the plan stay.
- 6.2: six chapters from `quizChapters(catalog, 10)`. Chapter titles are content from the catalog,
  so `toContainText(title)` on `stats.weak` is fine.
- 7.5: `test.use({ viewport: { width: 390, height: 844 }, device: 'phone' })` in a describe of its own,
  as toasts.spec.ts does, and no `@responsive` tag. Step 1: `shell.sheetLinks` 0 is `nav-courses`, 1
  is `nav-stats`. Step 4: a full load of /stats in the same page has a `default` history key only in a
  fresh tab: use `context.newPage()` and `new StatsPage(newPage)`.
- 5.1: rate every card of the topic, not half of them: with half the mean equals the quiz share.
- 6.2: chapter E also gets a recall rating of 1. Without it the app drops a chapter with one answer
  earlier, and the rule "2+ quiz answers" is not tested.
- 8.1: the rows count equals `counter` `data-total`, not 16 written by hand.

**Reported, not asserted** (the app differs, or the requirement is silent): medals on /stats use
accuracy while first-bronze/first-gold use the skill score; the level bar shows 100 % at 1 XP before the
level; "Статистика" is the second row of the "Ще" sheet after Courses, not after Cards (XP-011).

**After the review** (D:/projects/qa-patch/review-stats.md):

- 1.1: the stat tiles test (1234 XP) also checks the profile bar away from 0: level 4, 404 XP into
  it, 58 %. Every threshold row checks the bar at 0 only.
- 2.4 (new): one guest in `Asia/Tokyo` crosses midnight at 23:55 + 6 min Tokyo time, when Kyiv is at
  16:55: a day hard-coded to Kyiv stays on the old date. Chromium reports Kyiv as `Europe/Kiev`; the
  app's `Intl` handles both names the same, so that is not a bug.
- 5.1: of the topic's recall cards a quarter is rated 5, a quarter 3, a quarter 1, the rest unrated;
  the expected skill is computed from `(rating - 1) / 4` over all cards. With every card rated 5 the
  recall score was 1 whatever the formula.
- 6.2 step 3: the mutant that drops `totalXp` from the `xp-history` query key is not written. The
  query has the default `staleTime` 0, so /stats refetches on every mount and shows the new total
  either way; only the instant before the refetch differs. The claim is not proven by any test.
- API test of PROG-06: exact grants (rating 5 on a new card +5, first article +2) through
  `xpWithoutTasks`, which now also leaves out `daily_all_done`.
- 9.3: an article read on Tuesday adds its 3 minutes to this week (1380 s, delta -15 min).
- 10.1: every achievement row has a non-empty name (`stats.names`), and the bar of `level-3` (2/3) is
  filled to 67 % (`stats.achievementBar(id)`, located by class: the bar has no test id).

**API tests** (written by the main session): PROG-01 and PROG-06 in tests/api/progress-xp.spec.ts;
the account's streak in tests/clock/streak.spec.ts (server clock). The 300 XP cap of an import is not
a claim of these requirements and stays out.

## Prerequisites (main session, before the generator)

- `src/helpers/guest-storage.ts`: extend `GuestState` with `stats: {totalXp, streak, longestStreak, lastActiveDate}`, `xpLog: {amount, reason, refId?, at}[]`, `attempts: Record<sectionId, {at,n,y}[]>`, `tallies: Record<sectionId, {n, y, weeks: Record<monday, [n,y]>}>`, `daily: {date, tasks: {id, type, target, progress, completedAt}[]} | null`. Add `seedGuest(page, patch: Partial<GuestState>): Promise<void>` (replaces exactly the given top-level keys of `qa-hub-guest-v1`; throws if the key is absent).
- `src/helpers/xp.ts`: `xpToNext(level) = Math.round(100 * level ** 1.4)`, `xpAtLevel(level)` = sum of `xpToNext(1..level-1)` (written from the requirement, not imported from the app).
- `src/pages/stats-page.ts` + fixture `stats`: `goto(tab?: 'topics'|'ach')`; `root` `stats` (data-state empty|guest|user, data-tab); `back` `stats-back`; `tab(key)` `stats-tab`[data-key]; `tiles` `stats-tiles`; `xp` `stats-xp`; `accuracy` `stats-accuracy`; `streakBest` `stats-streak-best`; `streak` `stats-streak` (visually hidden: assert attributes); `weekDays` `stats-week-day`; `time` `stats-time`; `timeDelta` `stats-time-delta`; `weak` `stats-weak`; `weakStart` `stats-weak-start`; `weakPicker` `stats-weak-picker`; `weakOptions` `stats-weak-option`; `emptyQuiz` `stats-empty-quiz`; `levelBar` `stats-level-bar`; `levelLeft` `stats-level-left`; `levelXp` `stats-level-xp` (visually hidden); `topics` `stats-topics`; `topicRows` `stats-topic`; `topic(id)`; `notChecked` `stats-not-checked`; `near` `stats-near`; `nearItems` `stats-near-item`; `allAchievements` `stats-ach-all-link`; `achievements` `achievements`; `counter` `achievements-counter` (data-value, data-total); `filter(key: 'near'|'unlocked'|'all')` `achievements-filter-option`[data-key]; `rows` `achievement`; `row(id)`.
- `ProfilePage`: `level` `profile-level`, `levelTitle` `profile-level-title`, `levelHint` `profile-level-hint`, `levelXp` `profile-level-xp`, `levelProgress` `profile-level-progress`, `goal` `profile-goal`, `xp` `profile-xp`, `streak` `profile-streak`, `streakBest` `profile-streak-best`, `statsLink` `profile-stats-link`; chart: `chart` `xp-chart` (data-value, data-days, data-active), `chartBars` `xp-chart-bar`, `chartDay(date)` `xp-chart-day`[data-key], `chartTip` `xp-chart-tip`, `tableToggle` `xp-chart-table-toggle`, `tableRows` `xp-chart-row`.
- `QuizPage.exit` = `quiz-exit` (the way out of the full-screen run/results without a reload). `Shell.level` = `level`. `WhyPanel.skill(topicId)` = `skill-<topicId>`. `KbPage`: reuse the existing way of opening one article.

## Ambiguities and differences (app vs requirement/checklist)

1. `dash-acc` counts FINISHED quiz runs only; a single answer does not move it, and before the first finished run the home shows the start checklist with no tiles. PROG-06 is planned around a finished run.
2. Guests have no `level`, `xp-total` or `streak` in the header: header checks need an account; guest streak is read on /profile and /stats.
3. Daily tasks have no UI since 2026-12-03: DAILY-008/009 can only be observed in the guest store.
4. XP-011: in the "Ще" sheet Stats is the second row after **Courses** (Cards is a tab-bar item, not in the sheet); in the rail it is the last of the main group, not directly under Home. Planned as "below Home" / "after Courses".
5. Medals on /stats are accuracy from finished runs with ≥ 20 answers; the achievements first-bronze/first-gold use the skill score (quiz + recall)/2, so the two can disagree.
6. Accuracy, medals and study time on /stats ignore answers of unfinished runs, while weak chapters count every answer.
7. The level bar shows 100 % at 1 XP before the next level (rounding, seen at 363 XP).
8. Europe/Kyiv changes clocks at 03:00/04:00, so "across a DST change" is tested as local midnight after the change.
9. XP-013's "dashboard focus summary agrees in number" is not planned (wording of the home focus block, outside this block; app unit test `stats.test.ts`). XP-009 is not planned (PROG-11 covers it). The toast part of XP-003 is GEN-09.

## Not walked (planned from the code)

Everything that needs the clock (midnight, DST, consecutive days, lapse, streak cap, week chart on a fixed week); account import for medals/unchecked/weak/skill; the flawless and 9-question runs; recall/article as a streak start; clicking a weak-picker option; a level-up of an account.

Walked: empty and seeded guest /stats (all tabs, picker list), seeded /profile at 363 and 3707 XP, XP chart tooltip and table, account answer (header 20 = verdict +10 and streak toast +10), dashboard tiles after one run, all-skipped finished run (no XP, no streak), phone "Ще" sheet, phone back arrow.

## API tests (server rules, no UI)

- PROG-01/XP-002: fresh account imports 19 junior correct answers → totalXp 95, no levelUp; one more → 100, `levelUp {from:1,to:2}`; 100 junior answers → xpGained capped at 300.
- PROG-05, project `clock` (server clock): account streak +1 once per day with 10 × min(streak, 7); a skip and `quiz/finish` alone give nothing; a full missed day restarts at 1; longest kept.
- PROG-06/XP-001: after answers, recall rating and article read, `stats.totalXp` = sum of `xpLog` amounts.

## Ideas

Pink row for the weakest topic under 70 % (class only); `achievements-empty` for "Відкриті" of a new guest; XP-012 delta hidden tail at ≤ 480 px; Lead/Architect via real UI.

## Test Scenarios

### 1. PROG-01 Levels, rank names, level bar

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 profile shows level, rank, XP into level, XP left and bar at every threshold @REQ-PROG-01

**File:** `tests/e2e/stats-levels.spec.ts`

**Steps:**

1. Guest: goto dash, wait for dashboard.root. Data rows [xp, level, rank, next rank]: [99,1,Trainee,Junior QA], [100,2,Trainee,Junior QA], [363,2,Trainee,Junior QA], [364,3,Junior QA,Middle QA], [3706,6,Junior QA,Middle QA], [3707,7,Middle QA,Senior QA], [17861,13,Senior QA,Lead QA], [xpAtLevel(20),20,Lead QA,QA Architect], [xpAtLevel(30),30,QA Architect,''] - expect: Guest store exists
2. For each row: seedGuest(stats {totalXp: xp, streak: 2, longestStreak: 5, lastActiveDate: today in Europe/Kyiv}), then profile.goto() - expect: profile-level data-value = level, profile-level-title = rank, profile-goal data-value = next rank - expect: profile-level-hint data-value = xpAtLevel(level+1) - xp; profile-level-xp data-value = xp - xpAtLevel(level) - expect: profile-level-progress data-value = round((xp - xpAtLevel(level)) / xpToNext(level) * 100)
3. On the last row check the stat tiles (XP-004) - expect: profile-xp = xp, profile-streak = 2, profile-streak-best = 5 - expect: Mutant: packages/shared/src/engine/levels.ts `Math.pow(level, 1.4)` -> 1.5, or LEVEL_TITLES `from: 7` -> 8

#### 1.2. 1.2 /stats level path shows the bar and XP left @REQ-PROG-01

**File:** `tests/e2e/stats-levels.spec.ts`

**Steps:**

1. Guest: goto dash, seedGuest(stats totalXp 500, rest zero/null), stats.goto() - expect: stats-level-bar data-value = 29 (136 of 466) - expect: stats-level-left data-value = 330 and contains '330' and 'рівня 4' - expect: stats-level-xp data-value = 136 - expect: Mutant: apps/web/src/views/Stats.tsx `lvl.xpForNext - lvl.xpIntoLevel` -> `lvl.xpForNext`

### 2. PROG-04 The user's day ends at local midnight

**Seed:** `tests/seed.spec.ts`

#### 2.1. 4.1 at local midnight a new task set replaces the old one without a reload (DAILY-009) @REQ-PROG-04

**File:** `tests/e2e/stats-day.spec.ts`

**Steps:**

1. Guest + clock 2027-03-10T23:59:00+02:00; goto dash; poll readGuest until daily is set - expect: daily.date = '2027-03-10'
2. seedGuest(daily with tasks[0].progress = 1), reload - expect: tasks[0].progress = 1
3. page.clock.fastForward('02:00') (no reload), poll readGuest - expect: daily.date = '2027-03-11' - expect: every task id starts with '2027-03-11:' and every progress = 0 (nothing of the old set is left) - expect: Mutant: packages/shared/src/engine/progress.ts ensureDaily `current && today <= current.date` -> `current`

#### 2.2. 4.2 the same day keeps the same set after a reload (DAILY-008) @REQ-PROG-04

**File:** `tests/e2e/stats-day.spec.ts`

**Steps:**

1. Guest + clock 2027-03-10T12:00:00+02:00; goto dash; poll until daily is set; seedGuest(daily with tasks[0].progress = 1); read daily - expect: 3 tasks
2. Reload - expect: daily deep-equals the one read (progress kept) - expect: Mutant: ensureDaily: drop the `return current` line
3. seedGuest({daily: null}), reload, poll readGuest - expect: ids, types and targets equal the first set (same guest, same date gives the same set) - expect: Mutant: packages/shared/src/engine/daily-tasks.ts generator: add Math.random() to its seed

#### 2.3. 4.3 after a DST change the day still ends at local midnight @REQ-PROG-04

**File:** `tests/e2e/stats-day.spec.ts`

**Steps:**

1. Two data rows (test per row): spring 2027-03-28T23:59:00+03:00 -> next '2027-03-29'; autumn 2027-10-31T23:59:00+02:00 -> next '2027-11-01'. Guest + clock at the row instant; goto dash - expect: daily.date = the local date of the instant (2027-03-28 / 2027-10-31)
2. page.clock.fastForward('02:00'), poll readGuest - expect: daily.date = the next date - expect: Mutant: packages/shared/src/engine/time.ts localDate: replace the zone formatter by a fixed offset `new Date(Number(at) + 2*3600e3).toISOString().slice(0,10)` (spring row red)

### 3. PROG-05 Streak

**Seed:** `tests/seed.spec.ts`

#### 3.1. 5.1 the first real answer of the day starts the streak once; skips and a finished run do not (DAILY-007) @REQ-PROG-05

**File:** `tests/e2e/stats-streak.spec.ts`

**Steps:**

1. Guest + clock at noon; quiz.goto('sql'), startRun, skip all 10 questions to the results - expect: results visible; guest attempts.sql has 1 run - expect: guest stats.streak = 0 and no xpLog entry with reason 'streak'
2. profile.goto() - expect: profile-streak = 0
3. quiz.goto('sql'), startRun, answerWrong twice - expect: toast (state xp) visible after the first answer - expect: xpLog entries with reason 'streak' are exactly one, amount 10
4. profile.goto() - expect: profile-streak = 1, profile-streak-best = 1 - expect: Mutant: progress.ts countsForStreak `event.outcome !== 'skipped'` -> true, or drop `event.type !== 'quiz_finish' &&`

#### 3.2. 5.2 answer, recall rating and article read each continue the streak on consecutive days @REQ-PROG-05

**File:** `tests/e2e/stats-streak.spec.ts`

**Steps:**

1. Guest + clock 2027-03-10 noon; quiz sql: answer one question - expect: guest stats.streak = 1
2. page.clock.setSystemTime(2027-03-11 noon); recall.goto, start a session, show answer, rate one card - expect: guest stats.streak = 2
3. setSystemTime(2027-03-12 noon); open one KB article (chapter from the catalog) - expect: guest stats.streak = 3
4. profile.goto() - expect: profile-streak = 3, profile-streak-best = 3 - expect: streak grants in xpLog are [10, 20, 30] - expect: Mutant: progress.ts countsForStreak: also exclude `event.type !== 'recall'`

#### 3.3. 5.3 the streak bonus stops growing at 7 days @REQ-PROG-05

**File:** `tests/e2e/stats-streak.spec.ts`

**Steps:**

1. Guest + clock 2027-03-10 noon; goto dash; seedGuest(stats {totalXp 0, streak 6, longestStreak 6, lastActiveDate '2027-03-09'}); quiz sql: answer one - expect: streak = 7, last streak grant = 70
2. setSystemTime(2027-03-11 noon); quiz.goto('sql'), discard a resume offer if shown, answer one - expect: streak = 8, last streak grant = 70 - expect: Mutant: packages/shared/src/engine/xp.ts `streakCap: 7` -> 8

#### 3.4. 5.4 the streak lapses after a full day without activity and the longest is kept (DAILY-010) @REQ-PROG-05

**File:** `tests/e2e/stats-streak.spec.ts`

**Steps:**

1. Guest + clock 2027-03-10T23:59:00+02:00; goto dash; seedGuest(stats {totalXp 0, streak 3, longestStreak 5, lastActiveDate '2027-03-09'}); profile.goto() - expect: profile-streak = 3 (yesterday's activity still counts today)
2. page.clock.fastForward('02:00') without reload - expect: profile-streak = 0 - expect: profile-streak-best = 5 - expect: Mutant: progress.ts currentStreak: return `stats.streak` unconditionally
3. quiz sql: answer one; profile.goto() - expect: profile-streak = 1, profile-streak-best = 5 - expect: Mutant: advanceStreak `Math.max(stats.longestStreak, streak)` -> `streak`

### 4. PROG-06 Dashboard tiles and header follow activity

**Seed:** `tests/seed.spec.ts`

#### 4.1. 6.1 accuracy and practice days follow a finished run without a reload @REQ-PROG-06

**File:** `tests/e2e/stats-live.spec.ts`

**Steps:**

1. Account: importProgress(attempts {sql: [{at: now - 24h, n: 10, y: 5}]}); signIn; dashboard.goto(); set window.__noReload = 1 - expect: dash-acc data-value = 50, dash-days data-value = 1
2. In-app: shell.open('quiz'), pick section sql, startRun, answerCorrectly, finishRun (quiz-finish) - expect: results visible
3. Click quiz.exit (assert it is visible first) - expect: dash-acc data-value = 55 (6 of 11), dash-days data-value = 2 - expect: window.__noReload is still 1 - expect: Mutant: apps/web/src/progress/server-store.ts finishQuiz: drop the update/refetch of attempts

#### 4.2. 6.2 header XP and level follow an answer and equal the sum of the grants shown (XP-001) @REQ-PROG-06

**File:** `tests/e2e/stats-live.spec.ts`

**Steps:**

1. Account: import 19 junior questions with lastResult 1 (95 XP); signIn; quiz.goto('sql'), startRun - expect: xp-total data-value = 95, level data-value = 1
2. answerCorrectly; read quiz-xp-gain (gain) and the '+N XP' of the streak toast (bonus) - expect: xp-total data-value = 95 + gain + bonus - expect: level data-value = 2 - expect: api.progress: sum of xpLog amounts = stats.totalXp = xp-total - expect: Mutant: apps/web/src/Layout.tsx `data-value={stats.totalXp}` -> `{lvl.xpIntoLevel}`
3. Click quiz.exit, then shell.open('stats') - expect: stats-xp = the same total - expect: today's stats-week-day data-value = the same total - expect: Mutant: Stats.tsx drop `progress.stats.totalXp` from the xp-history queryKey

### 5. PROG-07 Topic skill and medals

**Seed:** `tests/seed.spec.ts`

#### 5.1. 7.1 topic skill is the mean of the quiz share and the recall score @REQ-PROG-07

**File:** `tests/e2e/stats-topics.spec.ts`

**Steps:**

1. Account: N = catalog questions of topic patterns, M = its recall cards. Import floor(N/2) of them with lastResult 1 plus attempts {patterns: [{at: now-24h, n: 10, y: 5}]}; api.rateCard 5 on floor(M/2) cards of the topic - expect: API calls succeed
2. signIn; dashboard.goto(); whyPanel.show() - expect: skill-patterns data-value = round((floor(N/2)/N + floor(M/2)/M) / 2 * 100), data-state = tested - expect: Mutant: packages/shared/src/engine/skill.ts `(quizPart + recall.score) / 2` -> `quizPart`

#### 5.2. 7.2 medals at 60/75/90 % with 20+ answers (XP-013) @REQ-PROG-07

**File:** `tests/e2e/stats-topics.spec.ts`

**Steps:**

1. Account: importProgress attempts (at now-24h), one run per section [n,y]: sql [20,12], api [20,15], cypress [20,18], manual [200,179], istqb [100,59], patterns [19,19]; signIn; stats.goto('topics') - expect: 6 stats-topic rows with data-state started
2. Read data-badge and data-value of each row - expect: sql bronze 60; api silver 75; cypress gold 90; manual silver 90 (179/200 rounds to 90, no gold); istqb none 59; patterns none 100 - expect: stats-topic-medal data-key = the row's data-badge
3. Read the row texts and order - expect: manual contains 'до золота 1' (never 0); sql 'до срібла 15'; istqb 'до бронзи 1'; patterns contains '1' - expect: data-value never increases down the list - expect: Mutant: apps/web/src/lib/stats.ts `MEDAL_MIN_ANSWERS = 20` -> 19, or `MEDAL_BRONZE = 60` -> 59

### 6. PROG-08 Unchecked topics and weak chapters

**Seed:** `tests/seed.spec.ts`

#### 6.1. 8.1 topics without answers fold into one row that opens them all @REQ-PROG-08

**File:** `tests/e2e/stats-weak.spec.ts`

**Steps:**

1. Account: import attempts {sql: [{at: now-24h, n: 10, y: 5}]}; signIn; stats.goto('topics'). K = catalog topics - 1 - expect: one stats-topic row (sql) - expect: stats-not-checked data-value = K, data-state closed, visible
2. Click stats-not-checked - expect: data-state open - expect: K rows with data-state unchecked, each data-value '' and data-badge none; their keys = all topic ids except sql - expect: Mutant: Stats.tsx `topics.filter((x) => x.n === 0)` -> `topics.filter((x) => x.n === 0).slice(1)`

#### 6.2. 8.2 weak chapters, weakest first, and their picker (XP-010) @REQ-PROG-08

**File:** `tests/e2e/stats-weak.spec.ts`

**Steps:**

1. Account: pick 6 catalog chapters with >= 10 questions and import results: A 2 wrong; B 1 right 2 wrong; F 1 right 1 wrong; C 2 right 1 wrong; D 7 right 3 wrong; E 1 wrong. signIn; stats.goto() - expect: stats-weak data-state weak, data-value 4 (D at 70 % and E with one answer are out) - expect: the block contains the titles of A, B, F and not of C (3 rows)
2. Assert stats-weak-start visible, click - expect: stats-weak-picker visible; option keys in order [A,B,F,C], data-value [0,33,50,67] - expect: Mutant: Stats.tsx `c.quiz.answered >= 2` -> `>= 1`, or `WEAK_ROWS = 3` -> 4
3. Assert option B visible, click - expect: URL is /quiz/<section of B>?ch=<B> and quiz-start is visible - expect: Mutant: apps/web/src/lib/stats.ts chapterQuizLink: drop `?ch=${chapterId}`

### 7. PROG-09 The /stats page and the XP chart

**Seed:** `tests/seed.spec.ts`

#### 7.1. 9.1 an empty guest sees dashes and a link to the quiz (XP-010) @REQ-PROG-09

**File:** `tests/e2e/stats-page.spec.ts`

**Steps:**

1. Fresh guest: stats.goto() - expect: stats data-state empty - expect: stats-xp 0; stats-accuracy data-value '' with text '—'; stats-level-left 100 - expect: Mutant: stats.ts accuracy `n > 0 ? ... : null` -> `: 0`
2. Assert stats-empty-quiz visible, click - expect: URL /quiz - expect: Mutant: Stats.tsx `<Link to="/quiz"` -> `to="/dash"`

#### 7.2. 9.2 the three tabs live in ?tab= and replace the history entry @REQ-PROG-09

**File:** `tests/e2e/stats-page.spec.ts`

**Steps:**

1. Guest: dashboard.goto(), shell.open('stats'), click tab topics - expect: URL ends ?tab=topics; data-tab topics; aria-selected true; stats-topics visible, stats-tiles count 0
2. Reload - expect: still data-tab topics
3. Click tab ach, then overview - expect: ?tab=ach shows achievements; overview has no tab param and shows stats-tiles
4. page.goBack() - expect: URL /dash - expect: Mutant: Stats.tsx setTab `{ replace: true }` -> `{}`

#### 7.3. 9.3 tiles, week chart, study time and its delta (XP-010, XP-012) @REQ-PROG-09

**File:** `tests/e2e/stats-page.spec.ts`

**Steps:**

1. Guest + clock 2027-03-10T12:00:00+02:00 (Wednesday); goto dash; seedGuest: stats {totalXp 500, streak 3, longestStreak 9, lastActiveDate '2027-03-09'}; tallies {sql: {n 87, y 51, weeks {'2027-03-08': [30,21], '2027-03-01': [57,30]}}}; xpLog (reason 'recall') amounts 999 at 03-07, 120 at 03-08, 30 at 03-10 (noon); stats.goto() - expect: stats-xp 500, stats-accuracy 59, stats-streak-best 9, stats-streak data-value 3
2. Read the 7 stats-week-day - expect: keys 2027-03-08..2027-03-14; values [120,0,30,0,0,0,0]; states past,past,today,future x4 - expect: first has aria-label and title 'пн: 120 XP' - expect: Mutant: packages/shared/src/engine/tallies.ts mondayOf: '1970-01-05' -> '1970-01-04'
3. Read time and delta - expect: stats-time data-value 1200, text '≈ 20 хв' - expect: stats-time-delta data-value -18, contains '▼ 18 хв' and 'від минулого тижня' - expect: Mutant: stats.ts `SECONDS_PER_ANSWER = 40` -> 30
4. seedGuest(tallies sql weeks {'2027-03-08': [100,60]}, n 100, y 60), reload - expect: stats-time data-value 4000, text '≈ 1 год 5 хв' (rounded to 5 above an hour) - expect: Mutant: stats.ts studyMinutes: return `m` without rounding to 5

#### 7.4. 9.4 way in from the rail and the profile; the profile has no achievements (XP-011) @REQ-PROG-09

**File:** `tests/e2e/stats-page.spec.ts`

**Steps:**

1. Guest: dashboard.goto() - expect: nav-stats visible and below nav-dash (boundingBox y)
2. Click nav-stats - expect: URL /stats
3. profile.goto() - expect: profile-stats-link visible; achievements count 0
4. Click profile-stats-link - expect: URL /stats - expect: Mutant: apps/web/src/views/Profile.tsx `<Link to="/stats"` -> `to="/leaderboard"`

#### 7.5. 9.5 phone: the Ще sheet leads to stats and the back arrow goes back @REQ-PROG-09 @responsive

**File:** `tests/e2e/stats-page.spec.ts`

**Steps:**

1. Phone (use the phone viewport/device as toasts.spec.ts does): profile.goto(), shell.openMoreSheet() - expect: nav-stats visible and directly below nav-courses
2. Click nav-stats - expect: URL /stats; stats-back visible
3. Click stats-back - expect: URL /profile (history back, not the dashboard) - expect: Mutant: Stats.tsx goBack: remove `e.preventDefault()` and `navigate(-1)`
4. goto('stats') directly in a new page of the context, click stats-back - expect: URL /dash

#### 7.6. 9.6 XP chart: bars for days with XP, a tooltip and a table with the same numbers (XP-008) @REQ-PROG-09

**File:** `tests/e2e/stats-chart.spec.ts`

**Steps:**

1. Guest + clock 2027-03-10 noon; goto dash; seedGuest(xpLog (reason 'recall'): 30 today, 120 at 2027-03-05, 999 at 2027-02-08 (31st day back)); profile.goto() - expect: xp-chart data-value 150, data-days 30, data-active 2 - expect: xp-chart-bar keys/values = [2027-03-05:120, 2027-03-10:30]
2. Hover xp-chart-day 2027-03-05 - expect: xp-chart-tip data-key 2027-03-05, data-value 120
3. Click xp-chart-table-toggle - expect: 2 visible xp-chart-row with the same keys and values as the bars - expect: Mutant: Profile.tsx `const DAYS = 30` -> 31

### 8. PROG-10 Achievements

**Seed:** `tests/seed.spec.ts`

#### 8.1. 10.1 counter, filter, rows and the 'almost' card (XP-005, XP-007, XP-010) @REQ-PROG-10

**File:** `tests/e2e/stats-achievements.spec.ts`

**Steps:**

1. Guest: goto dash; seedGuest(stats {totalXp 100, streak 0, longestStreak 4, lastActiveDate null}, attempts {sql: [{at: now, n: 5, y: 3}]}); stats.goto('ach') - expect: achievements-counter data-value 1, data-total 16 - expect: filter 'all' aria-pressed, 16 rows; 'Усі 16' on the button - expect: every row has non-empty achievement-desc, data-target > 0 and text 'min(value,target)/target'; row level-3 shows '2/3'
2. Click filter near - expect: row keys exactly [level-3, streak-7] - expect: Mutant: stats.ts `NEAR_FROM = 0.5` -> 0.6
3. Click filter unlocked - expect: row keys exactly [first-run], data-state unlocked - expect: Mutant: stats.ts filterAchievements 'unlocked' `a.unlocked` -> `!a.unlocked`
4. Click tab topics - expect: stats-near-item keys [level-3, streak-7]
5. Click stats-ach-all-link - expect: URL ?tab=ach, achievements visible

#### 8.2. 10.2 First run needs a finished run, Flawless needs 10+ without mistakes (XP-006) @REQ-PROG-10

**File:** `tests/e2e/stats-achievements.spec.ts`

**Steps:**

1. Fresh guest: stats.goto('ach') - expect: first-run and flawless rows data-state locked
2. quiz sql: startRun, answerSeries 9 correct, finishRun; stats.goto('ach') - expect: first-run unlocked - expect: flawless locked, data-value 0 - expect: Mutant: apps/web/src/lib/achievements.ts `MIN_FLAWLESS_QUESTIONS = 10` -> 9
3. quiz sql: startRun (10), 10 correct to the results; stats.goto('ach') - expect: flawless unlocked, data-value 1 - expect: counter grew by at least 1 - expect: Mutant: achievements.ts `a.y === a.n` -> `a.y < a.n`
