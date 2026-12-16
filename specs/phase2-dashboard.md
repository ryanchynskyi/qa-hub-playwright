# Phase 2 - Dashboard block (start checklist, Твій тиждень, plan on the home)

## Corrections by the main session

These win over the rest of the plan. Checked against the app at `320dde4e`.

- The prerequisites exist; names differ from the plan below. `src/helpers/runs.ts`:
  `importRuns(api, token, [{ sectionId, daysAgo, n, y }])` (asserts that every run landed),
  `finishRun(api, token, sectionId, { right, wrong })` (real answers today and the finish),
  `singleSectionTopics(catalog)` → `{ topicId, sectionId }[]` without the first topic. `noonOf` is
  inside `importRuns`. `DashboardPage`: `startCount`, `startSteps`, `readiness`, `accuracy`,
  `practiceDays`, `topics`, `topicRows`, `topicTable()` (`[topicId, percent, weak][]` in DOM order),
  `statsLink`, `planError`, `planRetry`. Component `WhyPanel` (fixture `whyPanel`): `open`, `root`,
  `close`, `scrim`, `clickScrim()`, `show()`, `formula`, `correct`, `wrong`, `unseen`, `total`,
  `topics`. `InterviewPage`: `deleteOpen`, `deleteConfirm`. `FocusWizard`: `setup`, `heading`.
- Tags go into `tag`, never into the title: `{ tag: ['@REQ-GEN-17'] }`.
- No UI words: states, values, hrefs and numbers instead of copy. `startCount` → `/0\D+3/`, the day
  of the plan in `cta` → `/1\D+7/`, the titles and the alert by visibility. Exceptions: «—» of the
  empty accuracy and «53 %» (`/53\s?%/`).
- Read `topicTable()` only after `expect(dashboard.topics).toHaveAttribute('data-value', …)`.
- Choose topics so that the order of the rows is neither the catalog's order nor its reverse.
- 1.5 and 1.6: the state before a reload and after it, as planned; the answers come from
  `api.checkAnswer`, the finish from `api.finishQuiz` / `api.finishPlanDay`.
- New 1.8 (DASH-054, @REQ-GEN-17), `test.use({ visitor: 'new' })`, `authedPage`: an account with no
  focus decision. Arrange one `api.checkAnswer` without a finish (an account with no progress at all
  gets the short dashboard instead), open `/dash`. The checklist and `focus.setup` are on the page,
  and the setup starts below the bottom of `dashboard.cta` (compare `boundingBox()`). Then click
  `dashboard.startStep('topics')`: the URL has `focus=edit`, `focus.setup` is in the viewport,
  `focus.heading` is focused. Walk it: if the setup is out of the viewport before the click, assert
  that too.
- 2.1: also `dashboard.title` contains `user.displayName` (desktop, DASH-041).
- 2.5: step 3 is dropped, it can not fail on its own. 2.7 is dropped: the requirement does not name
  the tie-break.
- 2.9: the text is «Розв'яжи щонайменше 5 питань теми, щоб побачити точність.» and there are no rows.
- 2.11: compare the `data-value` of the two tested rows with each other, then `data-state` of all
  rows: `tested` twice, then only `untested`.
- 2.13: click each of the four links (`accuracy`, `practiceDays`, `topics`, `statsLink`) in a table
  test or with `goBack()`; each opens `/stats`.
- New 2.14 (DASH-047, @REQ-PROG-15), `authedPage`: import runs at `daysAgo: 1` for topic A (80 of 100)
  and topic B (30 of 100). Before: two rows, B last and `weak`, `ctaGo` → B's section. Then save a
  focus with topic A only through the setup (`focus.setupOpen`, `focus.toLevelStep(A)`,
  `focus.save`). After: one row, A with 80 and not weak; `ctaGo` → A's section; `whyPanel.show()`:
  `whyPanel.topics` has one row, A's, and `whyPanel.total` is smaller than `catalog.questions.length`.
  The focus lives in localStorage and the fixture writes `skipped` on every load: no reload after the
  save.
- 3.1: pick the topic with `interview.toggleTopic(topicId)`.
- 3.3: make the weak target with `importRuns` (one topic, 10 answers, 2 right), so the href after the
  delete is `/quiz/<that section>?quick=1`.
- 3.4: `breakApi` before `dashboard.goto()`; with `authedPage` the plan was already asked once, which
  a full load forgets.
- 3.5 stays: the plan query is stale at once, so every visit of the home asks again. The assertion
  comes on the visit after the failed one, when the failure is already known. New 3.6 (DASH-052):
  60 minutes picked on `/plan` change the number of questions in the action of the home.
- New 2.15 (DASH-043, DASH-047): the exact readiness number, over all topics and in a focus. 1.6 also
  reads the statistics a plan day fills (DASH-050); new 1.9 is the order of DASH-054 after the
  checklist, on every layout.
- No API tests: `tests/api/plan.spec.ts`, `import.spec.ts` and `quiz-progress.spec.ts` own those
  endpoints.

## Application Overview

Home `/dash` of QA Interview Hub (uk UI, path routes), desktop only. Requirements: REQ-GEN-17 (start checklist), REQ-PROG-15 (Твій тиждень), REQ-PLAN-14 (plan on the home). Seed: `tests/seed.spec.ts` for all scenarios (the default seed stores the focus as `skipped`, so no wizard; a first-visit guest is not needed: the guest landing and wizard are in onboarding.spec). Not re-planned (covered): date row and day cells, `dash-cta` `plan` after an API interview and its link to /plan/day (plan.spec, PLAN-04); start steps after the two-step onboarding (plan-onboarding.spec); guest landing and focus wizard (onboarding.spec); the interview form, changing the date, deleting (interview.spec); eve, interview day, missed day, finished plan (tests/clock).

## Prerequisites (missing in src/, add before generating)

1. `ImportPayload.attempts` in src/api/client.ts: widen to `Record<string, { at: number; n: number; y: number }[]>` (announced). Server rules (probed): `n` 1..1000, `y` 0..1000, at most 20 runs per section, `at` a non-negative integer.
2. Helper `noonOf(offsetDays)` in src/helpers/data.ts: epoch ms of 12:00 Europe/Kyiv of the local date `today + offset` (the date comes from the same `localDate()` the specs use). Probe used `Date.UTC(y, m-1, d+off, 10)`, which is noon in winter only; the helper must use the zone, not a fixed offset. A second helper `importRuns(api, token, runs: {section, offset, n, y}[])` building the payload (`source: 'guest'`, other maps `{}`) keeps specs short.
3. DashboardPage (src/pages/dashboard-page.ts) lacks: `startCount` (`dash-start-count`), `readiness` (`dash-ready`), `accuracy` (`dash-acc`), `practiceDays` (`dash-days`), `topics` (`dash-topics`), `topicRows` (`dash-topic-row`) and `topicRow(key)`, `statsLink`, `planError` (`dash-plan-error`), `planRetry` (`dash-plan-retry`), `whyOpen` (`why-open`), `whyPanel`, `whyClose`, `whyScrim`, `whyFormula`, `whyTotal`, `whyCorrect`, `whyWrong`, `whyUnseen`, `skillRows` (`[data-testid^=skill-]` via a page-object member, not in a spec), `skillRow(topicId)`. A component `WhyPanel` is fine. `startSteps` count is `startStep` locators; add `startSteps` (all `dash-start-step`).
4. InterviewPage / ProfilePage: `interview-delete`, `interview-delete-confirm` (and `interview-delete-dialog`) are not in any page object (only `interview-change-open` is). The change flow `openChange`, `changeSave` and the chip inside `interview-change` exist.
5. `breakApi(page, 'me/plan', 500)` (src/helpers/network.ts) exists and is used for the failed plan load; no `page.request`.
6. Shell: use `shell.open('dash')` and `shell.link('profile')` for client-side navigation (no reload); check `dash` and `profile` are `NavTarget`s.
7. A check helper that compares the home to computed numbers: expected accuracy = `Math.round(sum y / sum n * 100)` over the runs inside the window, computed in the spec from the arranged runs (no magic numbers except the data table).

## Walk notes

Live walk with throwaway accounts (all deleted, see the report): imported past runs, a finished quiz and a finished plan day through the API, the interview saved, changed and deleted through the UI by client navigation, the readiness panel opened and closed (button, Escape). Probed facts used below:

- `POST /me/import` with `attempts` imports the runs (`imported.attempts` = count) and grants no XP: `xpGained: 0`, `xpLog` empty, `stats.lastActiveDate` null. A run dated today would count as practice only through its own date; an import does not create practice today by itself.
- The home reads imported runs: `dash-acc`, `dash-days` and `dash-topic-row` use them. But `dash-ready` stays 0 and the why-panel shows 0 correct, 2584 unseen: the readiness and `skill-*` come from per-question answers, not from runs. So the panel scenarios need real `checkAnswer` calls.
- Any imported run makes the account not a newcomer (start checklist gone) because `isNewcomer` only looks for runs and done plan days. An answered-but-not-finished quiz (checkAnswer without finishQuiz) keeps the checklist; `finishQuiz` removes it. A finished plan day adds a run of its own (15 answers, `me/plan/days/<date>/finish`), so the plan-day trigger cannot be separated from the quiz trigger by data (see Ambiguities).
- Windows probed with noon dates: 7-day window = today and the 6 days before (run at -6 counts, at -7 does not); 14-day window = today and 13 before (-13 counts, -14 does not). A topic with 4 answers has no row, with 5 it has one. Rounded percent: 69 weak, 70 not weak.

## Ambiguities (app vs requirement)

1. REQ-GEN-17 says the checklist is gone after "the first finished quiz OR the first finished plan day". The app detects it through quiz runs plus `days[].state==='done'` (WeekHome `isNewcomer`); finishing a plan day also writes a run for each of its sections (probed: sql n=15), so finishing a plan day always also ends the checklist through the run. The "plan day only" branch (days finished before 2026-12-03, which have no run) cannot be arranged with the current API; only the combined effect is testable. Source: dash-stats.ts `isNewcomer` comment.
2. `dash-start-step` `topics` is `done` only with a saved device focus (localStorage `qa-hub-focus`). With the default seed (`skipped`) it stays `todo` even for an account with an interview whose topics would seed a focus (walked: account with an interview on SQL, count 1, `topics` todo). test-ids.md says "done with a saved focus"; consistent, but a user may expect the interview to tick it.
3. `dash-topics` heading says «по темах фокусу» only with a saved focus; with the default seed (`skipped`) the topics block lists all topics even after an interview is saved (walked). Not a defect, a trap for assertions.
4. `dash-topic-row` `weak` is derived from the rounded percent (69.6 % shows 70 and is not weak); the requirement says "below 70 %". Use exact n=100 data (69/100, 70/100) so no rounding is in play.
5. The tie-break (equal percent: more answers is weaker; then topic id) is not in the requirements; walked: network 70 % (100 answers) and cicd 70 % (200 answers) order network, cicd, so cicd is the weaker.
6. `POST /me/import` silently skips (200, `skipped.attempts` 1) a run with `y > n`, an unknown section id or a future `at`; it does not reject them. Only `n < 1` and more than 20 runs per section are 400. Fine for the home, but a spec must read `imported.attempts` to know the data landed.
7. `dash-ready` is 0 and `why-panel` `data-value` is 0 for any imported-runs-only account; readiness is not accuracy. Do not assert readiness in the week scenarios.
8. `dash-cta-go` `weak` for the weakest topic whose weakest section is not the topic's first section: href is that section (walked: tsfix, not typescript).

## Data rules for all week scenarios

Catalog ids come from the `catalog` fixture: pick topics by position AFTER the first (index >= 3 for single-section topics), never `catalog.topics[0]`. For the two-section case use a topic with `sections.length > 1` that is not the first topic (in the dev catalog `typescript` with `tsfix`; the playwright topic is the first one and is unsuitable). Percent values must differ pairwise; the weakest row is never the first topic of the catalog. Runs are placed at `noonOf(offset)`; no run at offset 0 except where the scenario is about today. Registered users have `timeZone: 'Europe/Kyiv'`.

## API tests (for tests/api, not UI)

- REQ-PROG-15 data contract: `POST /me/import` with `attempts` returns `imported.attempts` = number of runs and `xpGained: 0`; `GET /me/progress` then has the runs in `attempts` and an empty `xpLog` and `stats.lastActiveDate` null (an import is not practice today). Negative: `n: 0` and 21 runs for one section answer 400 `bad_request`; no token answers 401. A run with `y > n`, an unknown section or a future `at` answers 200 with `skipped.attempts` 1 and no stored run.
- REQ-PLAN-14: `GET /me/plan` without a token answers 401; with no interview 200 and body `null`; after `createInterview` the plan has `days.length` = days to the date + 1. After `DELETE`/replace the next `GET /me/plan` reflects it (the home's refetch source).
- REQ-GEN-17: after `checkAnswer` only (no `finishQuiz`) `GET /me/progress` has `attempts` `{}`; after `finishQuiz` it has one run with `n` = answers, `y` = correct. After `startPlanDay`, answers and `finishPlanDay`, the plan day is `done` and `attempts` has one run for the day's section.

## Ideas (beyond the requirements, user decides)

- A run dated tomorrow (server skips it, see API tests) never reaches the 7-day window; a run at `at` = now counts as today.
- Third tie-break (equal percent and equal answers: topic id order) needs two topics with identical data.
- Guest week home: guest runs live in `qa-hub-guest-v1.attempts` (localStorage), not importable through the ApiClient; a guest with a finished quiz sees the same tiles (`guest-save-row` below).
- Local-midnight behaviour of the windows (needs `page.clock` and a run at 23:30 local).
- `dash-acc` / `dash-days` / `dash-topics` all link to `/stats`; `dash-stats-link` too (href check only).
- why-panel: phone bottom sheet (first 5 topics, `why-all`) not planned, desktop only.
- Start checklist `quiz` step with a saved focus of a topic with several sections points to the topic's first section.

## Test Scenarios

### 1. REQ-GEN-17 start checklist

**Seed:** `tests/seed.spec.ts`

#### 1.1. GEN-17.1 guest newcomer sees the checklist with three open steps and the start action

**File:** `tests/e2e/dashboard-start.spec.ts`

**Steps:**

1. As a guest on the default seed open `/dash` (state before: no runs, focus `skipped`). - expect: `dash-title` reads «Почнімо»; `dash-start` `data-value` is 0 and `dash-start-count` reads «Зроблено 0 з 3». Walked live. Red if the checklist is not rendered for a guest or the count is wrong.
2. Read the three `dash-start-step` rows. - expect: Keys, in order, exactly `quiz`, `topics`, `date` (from test-ids.md), all `data-state` `todo`; hrefs `/quiz?pick=1`, `/dash?focus=edit`, `/profile/interview`. Walked live (guest). Red if a step is missing, reordered, or a link changes.
3. Read `dash-cta` and `dash-cta-go`. - expect: `dash-cta` `data-state` `start`; `dash-cta-go` href `/quiz?pick=1`. Red if the guest gets `weak` or `plan` instead.
4. Check the statistics are absent. - expect: `dash-ready`, `dash-acc`, `dash-days`, `dash-topics` have count 0 (anchor: `dash-start` is visible in the same step). Red if statistics render under the checklist.

#### 1.2. GEN-17.2 account newcomer sees the checklist; no add-date tile; the quiz step starts a quiz

**File:** `tests/e2e/dashboard-start.spec.ts`

**Steps:**

1. With `authedPage` (fresh account, no runs, no interview, focus `skipped`) open `/dash`. - expect: `dash-start` `data-value` 0, `dash-start-count` «Зроблено 0 з 3», `dash-cta` `start`, `dash-cta-go` href `/quiz?pick=1`. Walked live (account with checkAnswer only, same state). Red if account newcomers are shown the statistics.
2. Check `dash-add-date` and `dash-date`. - expect: Both count 0: step 3 asks for the date, so the tile is hidden (test-ids.md). Red if the tile shows next to step 3.
3. Click `dash-start-step` `quiz`. - expect: URL becomes `/quiz` with `pick=1` and the section picker is shown (open the quiz page object's picker locator). Red if the step link is dead.

#### 1.3. GEN-17.3 a saved interview ticks the date step and puts the plan action in the checklist

**File:** `tests/e2e/dashboard-start.spec.ts`

**Steps:**

1. Arrange: account, `api.createInterview` for a date 3 days ahead (`localDate(3)`) with chapters of a topic that is not the first. No quiz is finished. Open `/dash`. State before: no interview, count 0. - expect: `dash-start` `data-value` 1 and count «Зроблено 1 з 3»; `dash-start-step` `date` `data-state` `done`; `quiz` and `topics` stay `todo` (focus is `skipped`, see Ambiguities 2). Walked live. Red if the date step is not read from the plan, or the interview ticks `topics`.
2. Read the plan blocks. - expect: `dash-date` visible with `data-value` 3; `dash-cta` `data-state` `plan`, `dash-cta-go` href `/plan/day?d=` + today. `dash-ready` count 0 (the checklist still replaces the statistics). Walked live. Red if an interview ends the checklist.

#### 1.4. GEN-17.4 a saved focus ticks the topics step (account)

**File:** `tests/e2e/dashboard-start.spec.ts`

**Steps:**

1. With `authedPage` open `/dash`, click `dash-start-step` `topics` (opens `/dash?focus=edit`), pick one topic that is not the first, next, pick a level, save, through the `focus` fixture. State before: count 0, topics `todo`. - expect: `dash-start` `data-value` 1; `dash-start-step` `topics` `data-state` `done`. NOT WALKED (no guest/account wizard walk in this run; steps from the app's week-home.spec and plan-onboarding.spec). Red if saving a focus does not tick the step.
2. Read the `quiz` step and `dash-cta-go`. - expect: Both hrefs match `/quiz/<first section of the chosen topic>?quick=1` (section id from `catalog.sections`); `quiz` stays `todo` ('always todo'). Red if the focus is ignored (href stays `/quiz?pick=1`).

#### 1.5. GEN-17.5 answers without a finished quiz keep the checklist; the finished quiz replaces it

**File:** `tests/e2e/dashboard-start.spec.ts`

**Steps:**

1. Arrange: account; take 3 question ids of one section from `api.questions`, `api.checkAnswer(id, 0, token)` for each. Do NOT call `finishQuiz`. Open `/dash`. State: answers recorded, no run. - expect: `dash-start` visible with `data-value` 0 and `dash-ready` count 0. Walked live. Red (outside side of the boundary) if answers alone end the checklist.
2. `api.finishQuiz(token, sectionId, ids)`, then reload `/dash`. - expect: `dash-start` count 0; `dash-ready` visible; `dash-title` contains «Твій тиждень»; `dash-cta` `data-state` `weak`. Walked live. Red (inside side) if a finished run does not end the checklist.

#### 1.6. GEN-17.6 a finished plan day replaces the checklist; a started but unfinished round does not

**File:** `tests/e2e/dashboard-start.spec.ts`

**Steps:**

1. Arrange: account with `createInterview` (date `localDate(3)`, one topic that is not the first, 15 min). `api.startPlanDay(token, today)` and `checkAnswer(id, 0, token)` for every returned question id; no `finishPlanDay`. Open `/dash`. State: round answered, day `todo`. - expect: `dash-start` visible (value 1: date done); `dash-cta` `plan`. NOT WALKED between answer and finish (from isNewcomer in dash-stats.ts: runs are written at finish; probed `attempts` stayed `{}` after the answers). Red if an answered round ends the checklist.
2. `api.finishPlanDay(token, today)`, reload `/dash`. - expect: `dash-start` count 0, `dash-ready` visible, the `dash-day` cell for today `data-state` `done`, `dash-cta` `data-state` `weak` (the plan action is gone, today is done). Walked live. Red if a finished plan day keeps the checklist or the plan action.

#### 1.7. GEN-17.7 guest: a finished quiz replaces the checklist

**File:** `tests/e2e/dashboard-start.spec.ts`

**Steps:**

1. As a guest (`page`, default seed) assert `dash-start` visible on `/dash`; then play one section through the quiz UI (quiz page object: `goto(sectionId)`, `startRun`, `answerCorrectly(api)`, `finishRun`), as plan-onboarding.spec step 3 does. - expect: Before: `dash-start` visible. NOT WALKED (existing spec precedent; no guest quiz walk in this run).
2. Open `/dash` again. - expect: `dash-start` count 0, `dash-ready` visible (statistics replace the checklist for a guest too). Red if only accounts leave the checklist.

### 2. REQ-PROG-15 Твій тиждень

**Seed:** `tests/seed.spec.ts`

#### 2.1. PROG-15.1 accuracy and practice days count the last 7 local days: run at -6 in, at -7 out

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange through `importRuns` (all at noon): topic A (not first) run offset -6 n=10 y=6; topic B offset -3 n=5 y=4; topic C offset -2 n=4 y=0; topic A again offset -7 n=5 y=5 (outside). Open `/dash`. State before: no runs. - expect: Walked live with this data: `dash-acc` `data-value` 53 (= 10/19; with the -7 run it would be 63), `dash-days` `data-value` 3 (days -6, -3, -2; the -7 run would make 4). Red if the window is 8 days, or the import counts.
2. Check the tile display and links. - expect: `dash-acc` text «53 %», `dash-days` text «3з 7» (3 + «з 7»), both href `/stats`. Walked live.

#### 2.2. PROG-15.2 only runs older than 7 days: «—» and 0 days, rows still show

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange: one run at offset -8, n=5 y=5, topic not the first. Open `/dash`. State: not a newcomer (a run exists) and nothing in the last 7 days. - expect: `dash-start` count 0 (any run ends the checklist); `dash-acc` `data-value` empty (attribute exists, value `""`) and text «—», not «0 %»; `dash-days` `data-value` 0. NOT WALKED (from `weekAccuracy` returning pct null and the tile code). Red if empty week shows 0 % or counts the old run.
2. Read `dash-topics`. - expect: `data-value` 1 and one `dash-topic-row` with `data-value` 100 (14-day window still has the run). Red if the two windows are mixed up.

#### 2.3. PROG-15.3 a day with XP and no finished quiz counts as a practice day

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange: import one run at offset -3 (n=5 y=4), then `api.checkAnswer(id, correctIndex, token)` for one fresh question today, no `finishQuiz`. Open `/dash`. State: runs on one day, XP on another. - expect: `dash-days` `data-value` 2 (the run day plus the XP day, distinct local dates). Walked partly (days counted today's XP + imported days: 4 with 3 imported days). Red if only runs count, or an XP day is counted twice.
2. Check `dash-acc`. - expect: `dash-acc` `data-value` 80 (4/5): the unfinished answer is not in the accuracy (accuracy reads runs). Red if answers outside runs leak into accuracy.

#### 2.4. PROG-15.4 topic rows use the last 14 days: -13 in, -14 out; 4 answers no row, 5 answers a row

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange (distinct topics, none first): T1 offset -3 n=5 y=4 (80 %, 5 answers: in); T2 offset -2 n=4 y=0 (4 answers: out); T3 offset -13 n=5 y=1 (20 %: last day inside); T4 offset -14 n=5 y=0 (just outside). Open `/dash`. - expect: `dash-topics` `data-value` 2; rows keys exactly T1 and T3 in that order (strongest first): `dash-topic-row` T1 `data-value` 80, T3 `data-value` 20. Walked live with the same data. Red if the window is 15 days (T4 appears), 13 days (T3 missing) or the minimum is 4 (T2 appears).
2. Read `data-state` of the rows. - expect: T3 `data-state` `weak`, T1 has no state. Walked live.

#### 2.5. PROG-15.5 six qualifying topics: only the five weakest, strongest first, weakest last and weak

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange six topics (none the catalog's first, weakest not the first listed) each as one run at offset -1, n=100: 90, 80, 75, 70, 69, 60 (y equal to the percent). Open `/dash`. State before: no runs. - expect: `dash-topics` `data-value` 5; the 90 % topic has no row. Walked live. Red if the cap is 6 or the strongest is kept instead of the weakest.
2. Read the rows in DOM order. - expect: `data-value` sequence 80, 75, 70, 69, 60; only the last (60) has `data-state` `weak`. Walked live. Red if the order is weakest-first or `weak` is on another row.
3. Control side: arrange only the five weakest (no 90 % topic) in a second account and compare. - expect: Same five rows. (Optional split into two tests if the generator prefers one account per boundary.) Red if the sixth topic changed the set.

#### 2.6. PROG-15.6 the last row is weak only below 70 %: 69 weak, 70 not weak

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Table test, two accounts: weakest topic y=69 of n=100 / y=70 of n=100 (offset -1), plus a stronger topic 85 and 90 for contrast, none the catalog's first. Open `/dash`. - expect: 69 case: last row `data-value` 69, `data-state` `weak`. 70 case: last row `data-value` 70, no `data-state` (70 not below 70). Walked live: 69 last and weak; 70 as a non-last row. The 70-last case NOT WALKED (code `pct < 70`). Red if the threshold is <= 70 or the flag is on every low row.
2. Read `dash-cta` in both cases. - expect: `dash-cta` `data-state` stays `weak` and `dash-cta-go` points to that topic's section in both. Red if the cta depends on the flag.

#### 2.7. PROG-15.7 equal percent: the topic with more answers is the weaker row

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange two topics at 70 %: X n=100 y=70 and Y n=200 y=140 (offset -1), plus a 90 % topic, none first. Open `/dash`. - expect: Rows order: 90 % topic, X, Y (Y last: more answers is weaker). Walked live (network 100 vs cicd 200). Red if the tie-break is dropped or reversed. Note: not in the requirement, a reviewed behaviour.

#### 2.8. PROG-15.8 the weak action starts the weakest section of the weakest topic

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange a two-section topic that is not the first (typescript: sections `typescript` and `tsfix`): section 1 offset -3 n=10 y=8, second section n=10 y=2 (topic 50 %); other topics 70-90 %, each n=100. Open `/dash`. - expect: `dash-topic-row` of that topic is last and `weak`; `dash-cta` `data-state` `weak`; `dash-cta-go` href is the SECOND section's `/quiz/<id>?quick=1`; the cta text names that section. Walked live (tsfix). Red if the first section of the topic is used.
2. Click `dash-cta-go`. - expect: The quiz of that section runs (quiz page object's run is visible, URL contains the section id). Walked live with another section.

#### 2.9. PROG-15.9 the weak action with no qualifying topic still leads to a quiz

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange: one run at offset -1, topic not first, n=4 y=2 (4 answers, no row). Open `/dash`. - expect: `dash-topics` `data-value` 0 and the empty text «Розв'язати щонайменше 5 питань теми, щоб побачити точність.» is shown (use the text from test-ids.md: «Розв'яжи щонайменше 5 питань теми, щоб побачити точність.»); `dash-cta` `weak`; `dash-cta-go` href starts `/quiz/` and ends `?quick=1`. NOT WALKED (code: `weakTopic` falls back to the first scoped topic). Red if the cta disappears or the empty text is missing. The exact fallback section is not asserted (undocumented).

#### 2.10. PROG-15.10 why-panel: opens from the readiness block with the counts of the answers

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange real answers (import has no effect here): in topic P (not first) answer 3 questions right and 2 wrong with `checkAnswer`, finish the quiz. Open `/dash`, click `why-open`. State before: panel closed, `why-open` `aria-expanded` false. - expect: `why-panel` visible (role dialog), `why-open` `aria-expanded` true; `why-formula` contains «Готовність = охоплення тем × точність». Walked live.
2. Read the counters. - expect: `why-correct` `data-value` 3, `why-wrong` 2, `why-total` equal to `catalog.questions.length` (2584 in the dev catalog), `why-unseen` = total - 5 (2579). Walked live with these numbers. Red if wrong answers are counted as correct or the unseen number is not total - answered.
3. Read the topic rows. - expect: The row `skill-<P>` has `data-state` `tested`, the other rows `untested`; the list has one `skill-*` row per catalog topic (20 in the dev catalog; use `catalog.topics.length`). Walked live. Red if untested topics are missing.

#### 2.11. PROG-15.11 why-panel list: tested topics weakest first, untested last

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange real answers in two topics (neither first): topic S 12 answers all right, topic W 2 answers right (lower coverage, lower skill). Open `/dash` and `why-open`. - expect: The first `skill-*` row is W (smaller `data-value`), second S, then all untested rows; `topic-skill` values ascend over the tested rows. NOT WALKED with two tested topics (walked with one: tested first, untested after in catalog order). Red if sorting is by catalog order or untested rows precede tested.

#### 2.12. PROG-15.12 why-panel closes by button, Escape and scrim; the focus returns to the block

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange a finished quiz (any). Open `/dash`; click `why-open`, click `why-close`. - expect: `why-panel` count 0, `why-open` `aria-expanded` false. Walked live.
2. Open again, press Escape. - expect: `why-panel` count 0; `why-open` is focused. Walked live (focus on `why-open`).
3. Open again, click `why-scrim`. - expect: `why-panel` count 0. NOT WALKED (test-ids.md: click closes). Red if the scrim does not close.

#### 2.13. PROG-15.13 the readiness block opens the panel, tiles and topics lead to /stats

**File:** `tests/e2e/dashboard-week.spec.ts`

**Steps:**

1. Arrange a finished quiz and one run so that tiles and rows show. Open `/dash`; click `dash-acc`. - expect: URL `/stats`. Walked: href `/stats` for `dash-acc`, `dash-days`, `dash-topics`; click not walked.
2. Go back, click `dash-topics`, back, click `dash-stats-link`. - expect: Each leads to `/stats` (test-ids.md). Red if a tile links elsewhere.

### 3. REQ-PLAN-14 the plan on the home

**Seed:** `tests/seed.spec.ts`

#### 3.1. PLAN-14.1 saving the interview shows the date row and the plan action at once (no reload)

**File:** `tests/e2e/dashboard-plan.spec.ts`

**Steps:**

1. Arrange: account with one finished quiz (checkAnswer + finishQuiz), no interview. Open `/dash`. State before: `dash-add-date` visible, `dash-date` count 0, `dash-cta` `weak`, `dash-cta-go` href `/quiz/<section>?quick=1`. - expect: Those four facts (walked live).
2. Click `dash-add-date-link`; on the form click chip `in3`, tick one topic (not the first), click `interview-save`. - expect: URL `/plan`. Walked live (via direct URL to the form; the tile link is the planned path).
3. Click the nav link home (`shell.open('dash')`), no reload. - expect: `dash` `data-state` `plan`; `dash-date` `data-value` 3; `dash-day` count 3 (today `today`, others `ahead`); `dash-cta` `plan`; `dash-cta-go` href `/plan/day?d=` + today; `dash-add-date` count 0. Walked live. Red if the home keeps the cached `null` plan.

#### 3.2. PLAN-14.2 changing the date refreshes the home: days and day count move

**File:** `tests/e2e/dashboard-plan.spec.ts`

**Steps:**

1. Arrange: finished quiz and `createInterview` at `localDate(3)`. Open `/dash` by URL once (the plan is now cached). State before: `dash-date` `data-value` 3, 3 `dash-day`, cta text «день 1 з 3». - expect: Those facts (walked live).
2. Client-navigate to the profile (`shell.link('profile')`), `interview-change-open`, chip `week` inside `interview-change`, `interview-change-save`. - expect: The change dialog closes. Walked live.
3. Client-navigate home (`shell.open('dash')`). - expect: `dash-date` `data-value` 7, 7 `dash-day` cells, `dash-cta` text contains «день 1 з 7», href `/plan/day?d=` + today. Walked live. Red if the cached plan is not invalidated.

#### 3.3. PLAN-14.3 deleting the interview removes the date row and the plan action

**File:** `tests/e2e/dashboard-plan.spec.ts`

**Steps:**

1. Arrange: finished quiz, runs for a weak topic (so `weak` has a target), `createInterview`. Open `/dash`. State before: `dash-date` visible, `dash-cta` `plan`, `dash-add-date` count 0. - expect: Those facts.
2. Client-navigate to the profile, click `interview-delete`, click `interview-delete-confirm`. - expect: The card shows `interview-upcoming` `data-state` `none`. Walked live.
3. Client-navigate home. - expect: `dash-date` count 0; `dash-cta` `data-state` `weak` with `dash-cta-go` href `/quiz/<weakest section>?quick=1`; `dash-add-date` visible. Walked live. Red if the home keeps the deleted interview's plan.

#### 3.4. PLAN-14.4 a failed first plan load shows the error, not 'no interview'; retry brings the plan back

**File:** `tests/e2e/dashboard-plan.spec.ts`

**Steps:**

1. Arrange: finished quiz and `createInterview` (`localDate(3)`). `breakApi(page, 'me/plan', 500)`, then open `/dash` (first load). State: server has an interview, the request fails. - expect: `dash-plan-error` visible with text «Не вдалося завантажити план до співбесіди.»; `dash-add-date` count 0 (not taken for 'no interview'); `dash-date` count 0; `dash-ready` visible (statistics stay). NOT WALKED (no tool to fail a request in the browser tools; from the app's week-home.spec and Dashboard.tsx). Red if the error is missing or the add-date tile shows.
2. Call the `restore` function of `breakApi`, click `dash-plan-retry`. - expect: `dash-plan-error` count 0; `dash-date` visible and focused; `dash-cta` `plan`. NOT WALKED. Red if retry does not refetch or focus falls to body.

#### 3.5. PLAN-14.5 a failed refetch keeps the last plan and shows no error

**File:** `tests/e2e/dashboard-plan.spec.ts`

**Steps:**

1. Arrange as above. Open `/dash` with the API working: `dash-date` visible. Then `breakApi(page, 'me/plan', 500)`, client-navigate to the profile and home again (so the plan query refetches). - expect: `dash-plan-error` count 0, `dash-date` still visible, `dash-cta` `plan`. NOT WALKED, and the refetch only happens if the query is stale on remount: generator must check `api` call count with `recordApiRequests(page, 'me/plan')` (at least 2 requests) before asserting, else drop the scenario. Boundary of 'first' in the requirement; red if a refetch failure blanks the home.
