# Phase 3: quiz-setup (setup screen, history, question vote)

## Corrections by the main session

These win over the rest of the plan. Checked against the app at `330aa55b`.

- The prerequisites exist; read them first: `QuizPage` (`setup`, `setupSummary`, `countNote`, `groupAll`,
  `chapterPicker`, `stats`, `startWeak`, `attempts`, `attempt`, `menu`, `wipe`, `rating`, `rateUp`, `rateDown`,
  `ratingError`, `level()`, `count()`, `group()`, `preset()`, `openFilters()`, `closeFilters()`,
  `attemptScores()`) and `src/helpers/quiz-setup.ts`: `groupsOf(questions)` and
  `recordAnswer(api, token, questionId, 'correct' | 'wrong' | 'skipped')`. The plan's `answerAs` is
  `recordAnswer` (the other name is taken in `hardest.ts`).
- The API tests are written (`tests/api/quiz-reset.spec.ts`, `tests/api/quiz-ratings.spec.ts`). A1 is dropped:
  `quiz-progress.spec.ts` proves that the latest answer wins. A5 reads the votes back through the owner's list.
- Titles say the claim in English, without the scenario number's dot or the tag; tags go into `tag`:
  `{ tag: ['@REQ-QUIZ-02'] }`.
- Pick sections, levels and groups by a predicate in the test (`catalog.sections` + `api.questions`); the
  same search in two tests goes to one function at the top of the spec. Stop at the first match: 22 sections.
- No conditions in a test: 1.2 step 1 and 4.1 step 2 always click `count('all')` (it is never disabled).
- 1.2: g1 + g2 must be smaller than the section, and `group(g2.index)` is also `aria-pressed=true` after its click.
- 1.6 step 4: after the reload also `setupSummary` is visible. The mutant turns step 1 red.
- 1.7: the same `group()` and `groupAll` locators work in the sheet. After Escape `chapterPicker` has
  `data-state=closed`. If the sheet's content needs a locator that is not in `QuizPage`, report it.
- 3.1: also assert that `start` was 10 before the click, so the 2 after it is the preset's.
- 4.1: a fresh `count('all')` is needed, the group has fewer than 10 questions.
- 6.1: assert the empty list of recorded URLs after the first click on `wipe` too.
- 6.2: the guest writes to localStorage at once, but read it with `expect.poll`.
- 7.1: `rating` is inside `question`; the anchor of its absence is the visible `quiz.skip`.
- 7.3, 7.4: after the reload the finished question is offered in `resume`; ignore that card, the presets
  work beside it.
- The `Mutant:` lines are for the main session, not steps.

## Application Overview

The setup screen of `/quiz/:sectionId` (filters, stat tiles, presets, order of a new run, history of runs, wipe) and the thumbs vote under a verdict. Explored live on projects `desktop` and `phone` (seed `tests/seed.spec.ts`), as a guest and as throwaway accounts (both deleted; guest votes withdrawn). Already covered and not re-planned: answering, results, keyboard (phase2-quiz), resume and quick run (phase2-resume).

Every test starts from a fresh browser state; signed-in tests use the `user` + `authedPage` fixtures (fresh account, deleted after the test). UI data is arranged through `api`; section, group and question ids are picked from `api.catalog()` / `api.questions()` by the predicate in the step, never typed in. "Run ids" below = `readSavedRun(page, sectionId)!.ids` (the app saves the run right after `quiz-start`, before any answer), read with `expect.poll`. After every click that changes state, assert with a web-first `expect`.

## Which layer proves which rule

- QUIZ-02 filters, disabled states, summary: client only (the API has no pool endpoint) → UI.
- QUIZ-03 tiles: client arithmetic over `GET /me/progress` → UI. "Latest answer per question wins" on the server → also API test A1.
- QUIZ-04 presets: client only → UI.
- QUIZ-05 order: client only (`pickIds`) → UI, read from the saved run.
- QUIZ-15 how many runs the screen shows: client only → UI. Server retention (20) is covered by the existing QUIZ-17 API test.
- QUIZ-16 account: clearing and "XP stays, not earned again" are server rules → API tests A2–A4; UI only for the menu/confirm (6.1). Guest: the store is localStorage, the API cannot prove it → UI 6.2.
- QUIZ-18: set/withdraw contract and rejections → API tests A5–A6; visibility, reload and rollback → UI.

## Prerequisites

Written by the main session before the generator runs.

1. `src/api/schemas.ts`: add `group: z.string()` to `Question` (the API returns it; zod currently strips it).
2. `src/api/client.ts`:
   - `resetSection(token: string, sectionId: string): Promise<void>`: body-less `POST me/sections/:id/reset`, expects 204.
   - `rateQuestion(questionId: string, value: 'up' | 'down' | null, by: { token: string } | { raterId: string }): Promise<{ questionId: string; value: 'up' | 'down' | null }>`: `PUT quiz/ratings/:questionId`, body `{ value }` or `{ value, raterId }`, expects 200. Negative tests use `api.raw.put`, as other API specs do.
3. `src/helpers/quiz-setup.ts`:
   - `groupsOf(questions: Question[]): { index: number; name: string; questions: Question[] }[]`: groups in first-appearance order; `index` equals `data-key` of `quiz-group`.
   - `answerAs(api: ApiClient, token: string, questionId: string, outcome: 'correct' | 'wrong' | 'skipped'): Promise<CheckResult>`: uses `correctIndex` + `checkAnswer`; `wrong` = `correct === 0 ? 1 : 0`, `skipped` = `choice: null`. (`helpers` already exports an `answerAs` somewhere per the codebase map: reuse it if it has this shape, else pick another name.)
4. `src/pages/quiz-page.ts`, new members:
   - Locators: `setup` = `quiz-setup`; `setupSummary` = `quiz-setup-summary`; `countNote` = `quiz-count-note`; `groupAll` = `quiz-group-all`; `chapterPicker` = `quiz-chapter-picker`; `stats` = `quiz-stats`; `startWeak` = `quiz-start-weak`; `attempts` = `quiz-attempts`; `attempt` = `quiz-attempt`; `menu` = `quiz-menu`; `wipe` = `quiz-wipe`; `rating` = `quiz-rating`; `rateUp` = `quiz-rate-up`; `rateDown` = `quiz-rate-down`; `ratingError` = `quiz-rating-error`.
   - `level(key: 'all' | 'junior' | 'middle' | 'senior'): Locator` = `quiz-level[data-key]`.
   - `count(key: QuizCount): Locator` = `quiz-count[data-key]`.
   - `group(index: number): Locator` = `quiz-group[data-key]`.
   - `preset(key: 'quick' | 'new' | 'all'): Locator` = `quiz-preset[data-key]`.
   - `openFilters(): Promise<void>`: asserts `setupToggle` visible, clicks it if `data-state=closed`, asserts `data-state=open`.
   - `closeFilters(): Promise<void>`: the reverse.
   - `attemptScores(): Promise<string[]>`: `"<data-value>/<data-total>"` of every `attempt` in DOM order (used inside `expect.poll`).
5. Fixtures: none new. Phone scenarios (1.7, 5.2) use their own `test.describe` with `test.use({ viewport: { width: 390, height: 844 } })` in the desktop project (the layout switches on a ≤ 900 px media query; `@responsive` would also run them on the other devices).
6. Existing helpers reused: `readSavedRun` (quiz-run.ts), `importRuns` (runs.ts), `breakApi`, `recordUrls` (network.ts).

## Ambiguities (app vs requirement)

1. **Likely app bug: presets ignore the chapter filter.** `weak/new/all/quick` are built from `levelPool` (level only), `apps/web/src/views/Quiz.tsx` ~455–492. Walked: Junior + chapter «Транзакції» → summary value 0, start disabled; click «Усі питання» → `quiz-start` enabled with value 51 while the summary still says «Junior · усі питання · Транзакції». The stat tiles ignore chapters too (code comment says this is intended for tiles). Decision for the user; no scenario asserts either behaviour, QUIZ-04 scenarios run with all chapters selected.
2. **Likely copy bug: the quick preset's hint** on desktop says «10 питань: спершу помилки, потім нові», but `quick` uses `pickIds` (never-answered first, mistakes get no priority; code comment: "mistakes have their own chip"). QUIZ-054 agrees with the code. Text is not asserted.
3. **QUIZ-15 says "last 5 runs"; the screen shows 3 on desktop** (`slice(0, 3)`) **and 4 on phones** (`slice(0, 4)`), as checklist QUIZ-052 and QUIZ-051 describe. The server keeps 20. Nothing shows 5. Scenarios follow the checklist; the wording in COVERAGE.md needs the user's decision.
4. **QUIZ-03: a skipped question counts as failed in the tiles** (`data-failed`, `lastResult === 0`), while the section tab splits it (`data-wrong` 1, `data-skipped` 1). Walked: correct + wrong + skipped → tiles 1/2/47, tab 1/1/1. Scenario 2.1 asserts both as they are. On phones the tiles' text shows only passed and failed; `data-new` is still set.
5. QUIZ-002 is worded for the section tab (`quiz-section` data attributes), COVERAGE QUIZ-03 for the tiles. 2.1 asserts both from one arrangement.
6. QUIZ-054 "random within each group" is not asserted: a test of randomness is probabilistic. 4.1 proves the group boundaries. Its mutant survives by chance with probability (a!·b!·c!)/n!, 1/560 for 3+2+3.
7. After a wipe the vote on the section's questions is not cleared (votes are analytics, separate table). Not in any requirement; not asserted.

## Checklist ids

- QUIZ-002 → 2.1, 2.2, A1
- QUIZ-003 → 1.1
- QUIZ-004 → 1.2
- QUIZ-005 → 1.3, 1.4
- QUIZ-006 → 1.5
- QUIZ-030 → 7.1, 7.2, 7.3, 7.4, A5, A6
- QUIZ-031 → 7.5
- QUIZ-051 → 1.7 (toggle, summary, hidden blocks, chapter sheet), 5.2 (four bars). Not planned: the focus switch `quiz-level[data-key=focus]` (needs a saved focus, not walked, belongs with the focus rules of QUIZ-01) and purely visual layout (2×2 grid, icon placement).
- QUIZ-052 → 1.6 (toggle, summary), 3.x (cards), 5.1 (three attempts), 6.1 (`quiz-menu`). Not planned: topic list with skill bar and goal tick (belongs to QUIZ-01, outside this brief); the «до Middle» summary text (needs a focus).
- QUIZ-054 → 4.1

## API tests

For `tests/api`, fresh `user` each.

- **A1** @REQ-QUIZ-03 (`tests/api/quiz-progress.spec.ts`, skip if an existing test already makes this exact claim): answer q1 wrong then correct, q2 correct then wrong. `GET /me/progress`: q1 `lastResult` 1, q2 `lastResult` 0. Mutant: `apps/api/src/progress/service.ts` answer upsert, drop `lastResult` from the `update` branch.
- **A2** @REQ-QUIZ-16 (`tests/api/quiz-reset.spec.ts`): answers and a finished run in section S and in section T. `resetSection(S)`: no question of S in `progress.questions`, `attempts[S]` absent; T's question state and `attempts[T]` unchanged. Mutant: `service.ts resetSection`, `deleteMany({ where: { userId, sectionId } })` → `deleteMany({ where: { userId } })`.
- **A3** @REQ-QUIZ-16: correct answer to q (grants contain `answer_first_correct`), note `totalXp`. Reset → `totalXp` equal. Correct answer to q again → no `answer_first_correct` / `answer_repeat` grant, `totalXp` equal. Mutant: `service.ts resetSection`, add `firstCorrectAt: null, lastXpDate: null` to the `updateMany` data.
- **A4** @REQ-QUIZ-16: `POST me/sections/:id/reset` without a token → 401 `unauthorized` (probed live). Mutant: `apps/api/src/routes/me.ts` reset handler, remove the user requirement.
- **A5** @REQ-QUIZ-18 (`tests/api/quiz-ratings.spec.ts`): with a random UUID `raterId`, set `down` → 200 `{ questionId, value: 'down' }`, then `null` → 200 `{ questionId, value: null }`; the same pair with `user.token` and no `raterId` → 200. Always end withdrawn (shared DB). The response echoes the value, so persistence of a withdrawal is not observable without the admin list; this is the contract only. Mutant: `question-ratings.ts`, `const guestId = userId ? null : raterId` → `const guestId = null`.
- **A6** @REQ-QUIZ-18 rejections, all probed live: no token and no `raterId` → 400 `bad_request`; `value: 'meh'` → 400 `bad_request`; `raterId: 'x'` → 400 `bad_request`; unknown question id → 404 `not_found`. Mutant: `question-ratings.ts`, delete `if (!question) throw notFound('question');` (the 404 case goes red).

## Ideas (beyond the requirements, the user decides)

- The armed `quiz-wipe` disarms by itself after 4 s (`page.clock`).
- Escape closes the `quiz-menu` popover.
- Thumbs are `disabled` while a vote is saving (`breakApi` with `delayMs`).
- Guest and account votes are stored under separate keys in one browser (`qa-hub-ratings-v1`: `guest` vs user id).
- A failed `POST me/sections/:id/reset` shows nothing to the user (`void store.resetSection(...)` has no catch): possibly a missing error state.

## Test Scenarios

### 1. 1. QUIZ-02: filters and start

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 Level filter changes the pool and the run @REQ-QUIZ-02

**File:** `tests/e2e/quiz-setup-filters.spec.ts`

**Steps:**

1. Guest. Pick a section and level L with 10 < count(L) < 20 from api.questions(); quiz.goto(section); openFilters(); assert count('all') is visible and click it. - expect: start has data-value = section question count
2. Assert level(L) is visible and click it. - expect: level(L) has aria-pressed=true - expect: start has data-value = count(L)
3. Assert start is enabled and click it. - expect: progress has data-total = count(L) - expect: Polled run ids, sorted, equal the sorted ids of the section's questions with level L - expect: Mutant: apps/web/src/views/Quiz.tsx, `const levelPool = questions.filter(inLevel)` → `const levelPool = questions`

#### 1.2. 1.2 Chapter filter: one group, two groups, all again @REQ-QUIZ-02

**File:** `tests/e2e/quiz-setup-filters.spec.ts`

**Steps:**

1. Guest. From groupsOf() of a section take two groups g1, g2 (more than two groups exist); goto; openFilters(); click group(g1.index). - expect: group(g1.index) has aria-pressed=true, groupAll has aria-pressed=false - expect: count('all') is aria-pressed=true or clicked so that start has data-value = g1 size
2. Click group(g2.index), then count('all'). - expect: start has data-value = g1 size + g2 size
3. Click groupAll. - expect: groupAll has aria-pressed=true - expect: start has data-value = section question count
4. Click group(g1.index), count('all'), then start. - expect: Polled run ids, sorted, equal the sorted ids of g1.questions - expect: Mutant: Quiz.tsx, `const pool = levelPool.filter((q) => selected.has(q.group))` → `const pool = levelPool`

#### 1.3. 1.3 Count 10 and 20 limit the run size @REQ-QUIZ-02

**File:** `tests/e2e/quiz-setup-filters.spec.ts`

**Steps:**

1. Guest. Section with more than 20 questions; goto; openFilters(). - expect: count('10') has aria-pressed=true - expect: start has data-value=10
2. Click count('20'). - expect: count('20') has aria-pressed=true - expect: start has data-value=20 - expect: countNote has count 0
3. Click start. - expect: progress has data-total=20 - expect: Polled run ids have length 20 - expect: Mutant: Quiz.tsx, `onStart(setup.count ? ids.slice(0, setup.count) : ids)` → `onStart(ids)`

#### 1.4. 1.4 A count above the pool is disabled, the note says how many match, the choice comes back @REQ-QUIZ-02

**File:** `tests/e2e/quiz-setup-filters.spec.ts`

**Steps:**

1. Guest. Section and level L with 10 < count(L) < 20; goto; openFilters(); click count('20'). - expect: count('20') has aria-pressed=true - expect: countNote has count 0
2. Click level(L). - expect: count('20') is disabled, count('10') is enabled - expect: count('all') has aria-pressed=true - expect: countNote is visible with data-value = count(L) - expect: start has data-value = count(L)
3. Click level('all'). - expect: count('20') is enabled and has aria-pressed=true again - expect: countNote has count 0 - expect: start has data-value=20 - expect: Mutant: Quiz.tsx countField, `disabled={c > pool.length}` → `disabled={false}`

#### 1.5. 1.5 An empty pool disables the start @REQ-QUIZ-02

**File:** `tests/e2e/quiz-setup-filters.spec.ts`

**Steps:**

1. Guest. From groupsOf() find a group g with no question of some level L while the section has questions of L; goto; openFilters(); click level(L). - expect: start is enabled
2. Click group(g.index). - expect: start has data-value=0 and is disabled - expect: count('10') and count('20') are disabled - expect: countNote has count 0 (the note is only for a non-empty pool) - expect: Mutant: Quiz.tsx startEl, `disabled={!total}` → `disabled={false}`

#### 1.6. 1.6 Desktop: filters sit behind the toggle, the summary carries the filtered pool @REQ-QUIZ-02

**File:** `tests/e2e/quiz-setup-filters.spec.ts`

**Steps:**

1. Guest. goto a section. - expect: setupToggle has data-state=closed - expect: setupSummary is visible with data-value = section question count - expect: level('all') has count 0
2. openFilters(). - expect: level('all'), count('10') and groupAll are visible - expect: setupSummary has count 0
3. Click group(g.index), then closeFilters(). - expect: setupSummary has data-value = g size and contains g.name (from the API)
4. Open filters again and reload the page. - expect: setupToggle has data-state=closed (closed on every mount) - expect: Mutant: Quiz.tsx, `const [filtersOpen, setFiltersOpen] = useState(false)` → `useState(true)`

#### 1.7. 1.7 Phone: opening the toggle hides tiles and presets; chapters come from a sheet @REQ-QUIZ-02

**File:** `tests/e2e/quiz-setup-filters.spec.ts`

**Steps:**

1. Own describe with viewport 390x844. Guest. goto a section. - expect: setupToggle has data-state=closed - expect: stats, preset('all') and setupSummary are visible
2. openFilters(). - expect: chapterPicker, level('all') and count('10') are visible - expect: stats and preset('all') have count 0 - expect: quiz.start stays visible
3. Click chapterPicker, click group(g.index), press Escape, closeFilters(). - expect: setupSummary has data-value = g size and contains g.name - expect: start has data-value = min(10, g size) - expect: stats and preset('all') are visible again - expect: Mutant: Quiz.tsx compact branch, `{!filtersOpen && (<div className="qs4-md">` → render the block unconditionally

### 2. 2. QUIZ-03: passed / failed / new tiles

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2.1 Tiles and the section tab count the latest answer per question @REQ-QUIZ-03

**File:** `tests/e2e/quiz-setup-stats.spec.ts`

**Steps:**

1. Fresh user, section S of N questions. Via answerAs: q1 wrong then correct, q2 correct then wrong, q3 skipped. - expect: No UI assertion yet
2. authedPage: quiz.goto(S). - expect: stats has data-value=N, data-passed=1, data-failed=2 (wrong + skipped), data-new=N-3 - expect: section(S) has data-total=N, data-correct=1, data-wrong=1, data-skipped=1 - expect: Mutant: Quiz.tsx `const passed`, `?.lastResult === 1` → `?.firstCorrectAt` (q2 would count as passed)

#### 2.2. 2.2 Tiles follow the level filter @REQ-QUIZ-03

**File:** `tests/e2e/quiz-setup-stats.spec.ts`

**Steps:**

1. Fresh user, section with levels A and B. Answer one question of A correctly and one of B wrong via answerAs; authedPage: quiz.goto(S). - expect: stats has data-passed=1, data-failed=1
2. openFilters(), click level(A). - expect: stats has data-value = count(A), data-passed=1, data-failed=0, data-new = count(A) - 1 - expect: Mutant: Quiz.tsx, `const weak = levelPool.filter(` → `const weak = questions.filter(`

### 3. 3. QUIZ-04: presets

**Seed:** `tests/seed.spec.ts`

#### 3.1. 3.1 «Слабкі місця» runs exactly the questions last answered wrong or skipped @REQ-QUIZ-04

**File:** `tests/e2e/quiz-setup-presets.spec.ts`

**Steps:**

1. Fresh user, section S. Via answerAs: q1 correct, q2 wrong, q3 skipped. authedPage: quiz.goto(S). - expect: startWeak is visible, enabled, data-value=2
2. Click startWeak. - expect: startWeak has data-state=on - expect: start has data-value=2
3. Click start. - expect: Polled run ids, sorted, equal [q2, q3] sorted - expect: Mutant: Quiz.tsx weak preset, `ids: () => shuffled(weak)` → `ids: () => shuffled(levelPool)`

#### 3.2. 3.2 «Нові» runs exactly the never-answered questions @REQ-QUIZ-04

**File:** `tests/e2e/quiz-setup-presets.spec.ts`

**Steps:**

1. Fresh user, section S of N questions. Answer q1 correct, q2 wrong, q3 skipped via answerAs; authedPage: quiz.goto(S). - expect: preset('new') is visible with data-value=N-3
2. Click preset('new'). - expect: preset('new') has data-state=on - expect: start has data-value=N-3
3. Click start. - expect: Polled run ids, sorted, equal the sorted ids of S without q1, q2, q3 - expect: Mutant: Quiz.tsx new preset, `ids: () => shuffled(fresh)` → `ids: () => shuffled(levelPool)`

#### 3.3. 3.3 «Усі» runs the whole section, past the default count of 10 @REQ-QUIZ-04

**File:** `tests/e2e/quiz-setup-presets.spec.ts`

**Steps:**

1. Guest, section S of N > 20 questions; quiz.goto(S). - expect: preset('quick') has data-state=on, start has data-value=10
2. Assert preset('all') is visible and click it. - expect: preset('all') has data-state=on, preset('quick') has data-state=off - expect: start has data-value=N
3. Click start. - expect: Polled run ids, sorted, equal the sorted ids of S - expect: Mutant: Quiz.tsx all preset, `ids: () => pickIds(levelPool, progress.questions)` → `ids: () => pickIds(levelPool, progress.questions).slice(0, 10)`

#### 3.4. 3.4 A preset with no questions is disabled @REQ-QUIZ-04

**File:** `tests/e2e/quiz-setup-presets.spec.ts`

**Steps:**

1. Fresh guest (no answers); quiz.goto(S). - expect: startWeak has data-value=0 and is disabled - expect: preset('new') is enabled - expect: Mutant: Quiz.tsx deskCards, `disabled={!p.n}` → `disabled={false}`

#### 3.5. 3.5 Changing a filter drops the chosen preset @REQ-QUIZ-04

**File:** `tests/e2e/quiz-setup-presets.spec.ts`

**Steps:**

1. Guest, section S of N > 20 questions; quiz.goto(S); click preset('all'). - expect: preset('all') has data-state=on, start has data-value=N
2. openFilters(), click count('20'). - expect: preset('all') has data-state=off - expect: start has data-value=20 - expect: Mutant: Quiz.tsx `change`, remove `preset: null,`

### 4. 4. QUIZ-05: order of a new run

**Seed:** `tests/seed.spec.ts`

#### 4.1. 4.1 Never-answered first, then fewest attempts @REQ-QUIZ-05

**File:** `tests/e2e/quiz-setup-order.spec.ts`

**Steps:**

1. Fresh user. From the catalog take the first section that has a group g of 8 or 9 questions. Via api.checkAnswer with the token: leave g[0..2] unanswered, answer g[3..4] once, answer every remaining question of g twice. - expect: api.progress(token) shows attempts 0,0,0,1,1,2,2,2(,2) for g in that order (guards the arrangement)
2. authedPage: quiz.goto(S), openFilters(), click group(g.index), click count('all') if it is not already pressed. - expect: start has data-value = g size and is enabled
3. Click start. - expect: Polled: run ids mapped to their arranged attempt count equal [0,0,0,1,1,2,2,2(,2)] - expect: Run ids, sorted, equal the sorted ids of g (the order inside a tier is not asserted) - expect: Mutant: Quiz.tsx `pickIds`, delete `.sort((a, b) => tries(a) - tries(b))`

### 5. 5. QUIZ-15: history of runs

**Seed:** `tests/seed.spec.ts`

#### 5.1. 5.1 Desktop shows the newest three runs, newest first @REQ-QUIZ-15

**File:** `tests/e2e/quiz-setup-history.spec.ts`

**Steps:**

1. Fresh user. importRuns: six runs of section S, n=10, y=daysAgo for daysAgo 1..6. - expect: No UI assertion yet
2. authedPage: quiz.goto(S). - expect: attempts is visible - expect: Polled attemptScores() equals ['1/10','2/10','3/10'] - expect: Mutant: Quiz.tsx, `const attempts = (...).slice(0, 3)` → `.slice(0, 5)`

#### 5.2. 5.2 Phone shows four bars, oldest on the left @REQ-QUIZ-15

**File:** `tests/e2e/quiz-setup-history.spec.ts`

**Steps:**

1. Own describe with viewport 390x844. Fresh user, same six imported runs as 5.1. - expect: No UI assertion yet
2. authedPage: quiz.goto(S). - expect: attempts is visible - expect: Polled attemptScores() equals ['4/10','3/10','2/10','1/10'] - expect: Mutant: Quiz.tsx `const recent`, remove `.reverse()`

#### 5.3. 5.3 The history belongs to its section @REQ-QUIZ-15

**File:** `tests/e2e/quiz-setup-history.spec.ts`

**Steps:**

1. Fresh user; importRuns one run into section S only. authedPage: quiz.goto(S). - expect: Polled attemptScores() has one entry (anchor: the data is loaded and rendered)
2. quiz.goto(T), another section. - expect: quiz.setup has data-key=T - expect: attempts has count 0 - expect: Mutant: Quiz.tsx `const attempts`, `progress.attempts[section.id] ?? []` → `Object.values(progress.attempts).flat()`

### 6. 6. QUIZ-16: wiping a section

**Seed:** `tests/seed.spec.ts`

#### 6.1. 6.1 Account: the first click only arms, the second clears answers and history @REQ-QUIZ-16

**File:** `tests/e2e/quiz-setup-wipe.spec.ts`

**Steps:**

1. Fresh user, section S of N questions: answerAs q1 correct, q2 wrong; importRuns one run of S. authedPage: recordUrls(page, `/sections/${S}/reset`); quiz.goto(S). - expect: stats has data-passed=1, data-failed=1 - expect: attempt has count 1
2. Assert menu is visible, click it, assert wipe is visible with data-state=idle, click wipe. - expect: wipe has data-state=armed - expect: stats still has data-passed=1, data-failed=1 - expect: Mutant: Quiz.tsx WipeButton, delete `if (!armed) return setArmed(true);`
3. Click wipe again. - expect: Polled recorded URLs have length 1 - expect: stats has data-passed=0, data-failed=0, data-new=N - expect: attempts has count 0
4. Reload the page. - expect: stats has data-new=N and attempts has count 0 (cleared on the server, not only on screen)

#### 6.2. 6.2 Guest: XP stays and the same answers earn nothing again @REQ-QUIZ-16

**File:** `tests/e2e/quiz-setup-wipe.spec.ts`

**Steps:**

1. Guest. Section S with a group g of exactly 2 questions; goto; openFilters(); click group(g.index); click start; answerCorrectly(api), goNext, answerCorrectly(api). - expect: quiz.xpGain was visible on the first verdict (anchor: these answers pay) - expect: Guest storage (readGuest) has stats.totalXp = X > 0; keep X
2. quiz.goto(S), open menu, click wipe twice (assert data-state=armed between the clicks). - expect: stats has data-passed=0, data-failed=0 - expect: readGuest stats.totalXp = X
3. openFilters(), click group(g.index), click start, answer the first question with answerCorrectly(api). - expect: quiz.verdict has data-state=correct - expect: quiz.xpGain has count 0
4. goNext, answerCorrectly(api). - expect: quiz.xpGain has count 0 - expect: readGuest stats.totalXp = X - expect: Mutant: apps/web/src/progress/guest-store.ts `resetSection`, delete `cleared[id] = clearQuestion(q);`

### 7. 7. QUIZ-18: vote after the verdict

**Seed:** `tests/seed.spec.ts`

#### 7.1. 7.1 No thumbs before the verdict, thumbs after it @REQ-QUIZ-18

**File:** `tests/e2e/quiz-rating.spec.ts`

**Steps:**

1. Guest. quiz.goto(S); click start. - expect: quiz.question is visible and all options are idle - expect: rating has count 0
2. quiz.skipQuestion(). - expect: rating is visible with data-state=none; rateUp and rateDown have data-state=off - expect: Mutant: apps/web/src/views/QuestionCard.tsx, render the `reactions` prop outside the answered (`answer &&`) condition

#### 7.2. 7.2 A click sets the vote, a click on the active thumb withdraws it @REQ-QUIZ-18

**File:** `tests/e2e/quiz-rating.spec.ts`

**Steps:**

1. Fresh user (the account's votes, no leftovers for other tests). authedPage: recordUrls(page, 'quiz/ratings/'); quiz.goto(S); start; skipQuestion(). - expect: rateUp is visible and enabled
2. Click rateUp. - expect: rating has data-state=up, rateUp has aria-pressed=true - expect: Polled recorded URLs have length 1 - expect: rateUp is enabled again (save finished)
3. Click rateUp again. - expect: rating has data-state=none, rateUp has aria-pressed=false - expect: Polled recorded URLs have length 2 - expect: Mutant: Quiz.tsx QuestionRating, `const next = vote === value ? null : value` → `const next = value`

#### 7.3. 7.3 An account's vote survives a reload @REQ-QUIZ-18

**File:** `tests/e2e/quiz-rating.spec.ts`

**Steps:**

1. Fresh user; answerAs exactly one question q of S wrong, so the weak preset always gives q. authedPage: quiz.goto(S); click startWeak, click start, skipQuestion(). - expect: question has data-key=q - expect: rating has data-state=none
2. Click rateDown; wait until rateDown is enabled. - expect: rating has data-state=down
3. Reload (quiz.goto(S)); click startWeak, click start, skipQuestion(). - expect: question has data-key=q - expect: rating has data-state=down - expect: Mutant: apps/web/src/lib/question-ratings.ts `writeRatings`, delete the `localStorage.setItem` line

#### 7.4. 7.4 A guest's vote survives a reload @REQ-QUIZ-18

**File:** `tests/e2e/quiz-rating.spec.ts`

**Steps:**

1. Guest. quiz.goto(S); start; q = currentQuestionId(); skipQuestion() (q becomes the only weak question); click rateDown and wait until it is enabled. - expect: rating has data-state=down
2. quiz.goto(S) (reload); assert startWeak has data-value=1; click startWeak, click start, skipQuestion(). - expect: question has data-key=q - expect: rating has data-state=down
3. Click rateDown again (also withdraws the row from the shared database). - expect: rating has data-state=none and rateDown is enabled - expect: Mutant: apps/web/src/lib/question-ratings.ts, `raterKey = (userId?: string) => userId ?? GUEST` → `userId ?? crypto.randomUUID()`

#### 7.5. 7.5 A failed save rolls the thumb back and shows the error @REQ-QUIZ-18

**File:** `tests/e2e/quiz-rating.spec.ts`

**Steps:**

1. Fresh user. authedPage: quiz.goto(S); start; skipQuestion(); click rateUp and wait until it is enabled. - expect: rating has data-state=up - expect: ratingError has count 0
2. breakApi(page, 'quiz/ratings/*', 500); recordUrls(page, 'quiz/ratings/'); click rateDown. - expect: Polled recorded URLs have length 1 - expect: ratingError is visible with role=alert - expect: rating has data-state=up (back to the previous vote, not to none), rateDown has data-state=off - expect: Mutant: apps/web/src/lib/question-ratings.ts `rateQuestion`, delete `set(before);`
