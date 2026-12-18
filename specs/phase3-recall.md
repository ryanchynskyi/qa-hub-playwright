# Phase 3: Recall setup, result, badge, progress, intro, due-card XP

## Corrections by the main session

Win over everything below. Scenario numbers are the ones in the titles (1.1, 2.1 … 10.2), not the suite's.

**Already in src/, use these names** (read the files first):

- `RecallPage` (src/pages/recall-page.ts): the Prerequisites names, plus `h1` (every h1 of the page),
  `intro` (setup paragraphs), `howSteps`, `lowTheory(id)`, `progressLink(topicId)`,
  `expectPool({ total, fresh, due, learning, know })`, `goto(scope)` with `''`, `'all'`, `'due'`, a topic id or
  `'ch/<id>'` (waits for the setup or the caught-up page), `rateNext(rating)` and `session(ratings)` (both return ids).
  There is no `progressToggle`: use `progressRows`.
- `shell.dueBadge`.
- src/helpers/recall.ts: `findGroup(cards, 'topicId' | 'chapterId', fits)`, `cardGroups`, `coreCount`, `importCards`
  (rated cards with any rating and due day, for an account), `importKnownTopic`.
- Cards come from `api.recallCards()` (it has `core`); no `recallIndex` method was added.

**General**

- Phone scenarios (1.2, 2.6, 10.1) have no `test.skip` and no `@responsive`: put them in a describe with
  `test.use({ device: 'phone', viewport: { width: 390, height: 844 } })`, as tests/e2e/kb-phone.spec.ts does.
- No donate helper: `noteSessionFinishForDonate` counts only a session whose last card was rated, and the offer
  needs two of them; 7.3 and 7.4 finish at most one.
- Due cards of an account come from `importCards` (`dueInDays: 0`), not from `page.clock`: an installed browser clock
  beside a real server clock is a state no user has. Only the guest scenarios (6.1, 6.2, 8.2) use `page.clock`.
- URLs: `toHaveURL('recall/<id>')` (baseURL is applied).
- Order the assertions so that the one which kills the mutant is an `expect` on a visible state.

**After the generator run**

- `removedIntro` became `intro` (paragraphs of the setup, count 0): `check:ids` refuses ids that are not in test-ids.md, also in
  an absence check. `sheet` is found by its dialog role for the same reason (`recall-sheet` is only mentioned in a note).
- 6.1 is split into "before the day" and "once due", two ratings each: a third finished session brings the donate sheet.

**Per scenario**

- 1.1: step 5 also checks that a click on `topic('all')` leads to `recall/all`. Pick U and T with different card counts.
- 2.1: one load, no clock. Topic T; import A=5 (14 days), B=3 (3 days), C=1 (0 days), D=5 (0 days). Pool: fresh n-4, due 2,
  learning 1, know 1; sum = n; hero 2; `dueSwitch` checked; `start` data-value=2 (only the due cards).
  D is the proof that «Знаю» never counts a due card.
- 2.2 step 5: pick the chapter by `coreCount(cards) === 0`.
- 2.4: after `goto`, `caughtUp` data-value=1 (one card comes back first).
- 2.6 also: with the row open go to a topic through `picker` / `sheetTopic`: `setToggle` stays `open` (remembered while the tab
  lives).
- **2.7 @REQ-REC-02 (new, recall-setup.spec.ts) no weak topic, no quiz link.** Account; T = the topic with the fewest cards;
  `importKnownTopic`; goto recall: `caughtUp` visible, `know` data-value = cards of T, `nextNew` visible, `weakQuiz` count 0.
  Mutant: Recall.tsx `r.tested ? Math.round(r.skill * 100) : null` → without the `tested` check.
- 3.1: import c1=3, c2=1, c3=2 with dueInDays 0 and c4=5 with 14 days. Expected: the first three are c2, c3, c1, then
  the new ones (as a set), the last is c4. Take c1, c2, c3 so that the API order is not the expected one.
- 3.2: `api.rateCard` with 1…5 is right (only rating 1 is due). Expected tags come from the order of the ids you read.
- 6.1 / 6.2: install the clock at a fixed future instant as written; the XP comes from `readGuest(page)` with `expect.poll`.
- 7.1: the «Не знаю» row: assert only value, state and theory (its text is a difference from the checklist, see below).
  The «Частково» row text: the number of days is the rule, so check `/3/` in it is enough with `data-value=3`.
- 7.4: step 4 expects `done` gone and the caught-up page.
- 8.1: cards through `importCards` (0 days for two, 3 days for one): pool due=2, badge 2, and before it one load with no
  due card (a card with 3 days): badge absent.
- **8.2 @REQ-REC-08 (new, recall-badge.spec.ts) the badge follows a rating without a reload.** Guest, `page.clock.install`
  now; goto recall, start, `session([1])`; `page.clock.fastForward(61_000)` (the shell's own clock ticks once a minute);
  `dueBadge` data-value=1; then `again`, `start`, `session([5])`: `dueBadge` count 0.
  Mutant: Layout.tsx `due = catalog ? dueCardCount(...)` computed with `Date.now()` of the mount only (no tick).
- 9.1: X and Y through `importCards`: X (small topic) one card 5 and one card 1, Y (large) two cards 3, all dueInDays 0: with nothing
  due the page is the caught-up one and has no progress rows. X data-due=2, Y data-due=2.
- **9.2 @REQ-REC-09 (new, recall-progress.spec.ts) a topic above the goal is not marked.** Account; the smallest topic, all its
  cards rated 5 with dueInDays 0: one row, text ends with 100, `progressLink` has no `data-state`.
  Mutant: Recall.tsx `weakestTopic(scored...)` → the first scored topic.
- 10.2: use `recall.h1` (count 1) in the three views.

**After the review** (D:/projects/qa-patch/review-recall.md; these win over the lines above)

- 2.1: C and D share the `core` flag (else the default preset starts 1, not 2). Also: the page is longer than the screen
  and `start` is fully on it (desktop sticky bar); then switch off, count all, preset «Нові»: start = n − 4.
- 2.2: step 1 `hero` count 0 (a guest has nothing due); step 3 clicks `preset('quick')` after count 20: start 10.
- 2.4: T has more than 11 cards; the caught-up page also shows `topicList` with T pressed and `caughtDashboard` → `/dash`.
- 3.2: each tag ends with the name of its rating, read from the rating buttons' labels (1 → 1, 2-3 → 3, 4-5 → 5).
- 6.1 step 4: `xpGain` is not asserted; the guest's `xpLog` check of the same step is the stronger one.
- 7.1: `aiSoon` count 0 also on the back of the first card. 7.2: scale `know` 1, `partly` 0, `dontknow` 0.
- 7.3: the verdict texts are told apart, not named: `recall-verdict` has no state attribute, so a swap of the high and
  low texts is not caught.
- 9.1: `progressBlock` (`recall-progress-toggle`) count 0 before a rating, visible after (the "no `progressToggle`" line
  above is void).
- 10.1 / 10.2: the removed ids `recall-subtitle`, `recall-intro`, `recall-settings` count 0 on the phone and the desktop
  through `removedId` (`check:ids` requires them in the catalog's removed list); the desktop paragraph check stays.
- New, recall-phone.spec.ts, REC-08: an account with two cards due today has `shell.tabDueBadge` = 2 on the phone tab bar.

**Checklist differences to report, not to assert:** the badge lags up to a minute after «Не знаю» (RECALL-016 says "equals"), the
«Не знаю» row of the result says «ще раз у цій сесії» when the session is over (RECALL-012: «повернеться …»), «Ще сесія»
opens the setup and does not start a session (RECALL-013 "restarts").

## Application Overview

Recall block of phase 3 (REC-01, 02, 03, 07, 08, 09, 10 and the rest of REC-06): 20 UI scenarios, uk UI. Already covered and not re-planned: tests/e2e/recall.spec.ts (REC-04, 05), tests/api/recall.spec.ts (XP of new cards, intervals, same-day repeats). The server-clock part of REC-06 is written by the main session.

## Conventions for every scenario

- Fresh state. Ids, sizes and texts of content come from the API: `api.catalog()` (topics, sections), `api.recallIndex()` (ids, topicId, chapterId, core; in content order), `api.recallCards()`. Never hard-code a card, topic or chapter id.
- Account data: `api.rateCard(user.token, id, rating)` BEFORE the `goto` that reads it. Guests rate through the UI.
- Browser clock: `page.clock.install({ time })` before the `goto`; jump with `page.clock.setSystemTime(t)` followed by `goto`.
- Phone scenarios: tag `@responsive` and `test.skip(device !== 'phone', …)` (project `phone`).
- A mutant counts only when an `expect` fails: assert a control visible and enabled before clicking it.

## Prerequisites (main session adds these to src/ before the generator runs)

**src/api/schemas.ts:** `RecallIndexCard = z.object({ id: z.string(), topicId: z.string(), chapterId: z.string(), core: z.boolean() })`. Check `core` against the response: every index item walked had it.
**src/api/client.ts:** `recallIndex(): Promise<RecallIndexCard[]>` → `GET recall/index`.

**src/pages/recall-page.ts (RecallPage):**

- `setup` = `recall-setup`; `topicList` = `recall-topics`; `picker` = `recall-topic-picker`; `sheet` = `recall-sheet`; `setToggle` = `recall-set-toggle`
- `chapterRow(chapterId: string): Locator` → `recall-chapter[data-key]`
- `sheetTopic(topicId: string): Locator` → `recall-topic[data-key]` inside `recall-sheet`
- `dueSwitch` = `this.topic('due')` (`recall-topic[data-key=due]`)
- `preset(key: 'core' | 'quick' | 'new' | 'all'): Locator` → `recall-preset[data-key]`
- `count(key: '10' | '20' | 'all'): Locator` → `recall-count[data-key]`
- `learning` = `recall-learning`; `last` = `recall-last`; `scope` = `recall-scope`
- `nextNew` = `recall-next-new`; `weakQuiz` = `recall-weak-quiz`
- `knowCount` = `recall-know-count`; `doneCount` = `recall-done-count`; `xpGain` = `recall-xp-gain`; `verdict` = `recall-verdict`
- `scale(key: 'know' | 'partly' | 'dontknow'): Locator` → `recall-result-scale[data-key]`
- `lowRows` = `recall-low-row`; `lowRow(cardId: string): Locator`; the theory link is `recall-low-theory` inside the row
- `redo` = `recall-redo`; `again` = `recall-again`; `toDashboard` = `recall-dashboard`; `aiSoon` = `recall-ai-soon`
- `progressToggle` = `recall-progress-toggle`; `progressRows` = `recall-progress-row`; `progressRow(topicId: string): Locator`; the link is `recall-progress-link` inside the row
- `async rateNext(rating: 1 | 3 | 5): Promise<string>`: `showAnswer()`, read `currentCardId()`, `rateCard(rating)`, return the id
- `async session(ratings: (1 | 3 | 5)[]): Promise<string[]>`: `rateNext` for each, then click `finish` if the result is not shown yet; returns the ids

**src/components/shell.ts:** `dueBadge` = `page.getByTestId('nav-recall-due')`.
**Guests who finish 2+ sessions** (7.3, 7.4): `page.addInitScript(() => localStorage.setItem('qa-hub-donate-offer', 'dismissed'))` in the test or a fixture option, otherwise the donate sheet may cover the page (test-ids.md, donate section). Not reproduced in the walk.

**Data picks** (helpers over `api.recallIndex()`; all shapes confirmed to exist today):

- topic with fewer than 10 core cards and at least 21 cards (2.2, 2.3)
- chapter with no core card (2.2); chapter with exactly 1 card (7.2, 6.x); chapter with at least 6 cards (3.1, 3.2)

## Differences between the app and the requirements

1. **Badge lag (REC-08):** right after a «Не знаю» rating the setup shows the card as due but `nav-recall-due` stays absent until a reload or the next minute tick (`useNow(60_000)` in Layout.tsx). No scenario asserts the lag; possible bug, user's call.
2. **Result text of a «Не знаю» card:** after the session is finished the weak row still says «ще раз у цій сесії». RECALL-012 expects «повернеться …». Possible bug, user's call; 7.1 does not assert the text of the «Не знаю» row.
3. **Verdict:** test-ids.md says `recall-verdict` follows the average (≥4 / ≥3); the app and RECALL-025 use the share of «Знаю» (≥80 % / ≥50 %). The plan follows the checklist and the app.
4. **XP on the result** includes the streak bonus of the first activity of the day (guest, 3 cards: 3+3+5+10 = 21). XP-of-a-card claims are therefore checked in the guest `xpLog` (`reason: 'recall'`), not by `recall-xp-gain` alone.
5. **Phone how-to** has no test id: 10.1 counts `listitem` roles inside `recall-setup`.

## Ambiguities / not covered

- `recall-weak-quiz` hidden when no topic is weak: needs a whole topic at 70 % or more (every quiz question and card); not arranged. 2.4 covers only the shown state.
- The `recall-xp-gain` absence when 0 XP is not asserted (a new day always pays the streak).
- Stored rating 2 → «завтра» in a weak row is unreachable from the UI (only 1/3/5 are sent).

## Not walked

- Every step that sets the browser clock (2.1 step 3, 6.1, 6.2, 8 step 4): the planner's tools cannot set it. An account session under an installed clock is also unverified.
- Clicking `recall-caught-setup`, `recall-redo`, `recall-next-new` and `recall-weak-quiz`: behaviour taken from Recall.tsx / RecallSession.tsx (the buttons and their attributes were seen).
- Phone setup after a «Не знаю» rating (10.1 step 3): after a «Частково» rating the phone showed the caught-up page.

## Checklist ids

| id            | where                                                                                                                                                                                     |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RECALL-001    | 2.6 (phone line, set row), 10.1 (how-to), 2.1 (tiles, hero). Not covered: h2/lead copy, `recall-strip-back`, remembered state of the set row, no ticker (not in the block's requirements) |
| 002           | 1.1                                                                                                                                                                                       |
| 003           | 2.3                                                                                                                                                                                       |
| 004, 005, 007 | recall.spec.ts (REC-04, 05)                                                                                                                                                               |
| 006           | 6.1, 6.2, api/recall.spec.ts                                                                                                                                                              |
| 008           | 6.1, api/recall.spec.ts                                                                                                                                                                   |
| 009           | 3.1                                                                                                                                                                                       |
| 010           | 3.2                                                                                                                                                                                       |
| 011           | recall.spec.ts (keys); focus move not in this block                                                                                                                                       |
| 012           | 7.1                                                                                                                                                                                       |
| 013           | 7.4, 7.2                                                                                                                                                                                  |
| 014           | 9.1                                                                                                                                                                                       |
| 015           | not in this block (save failure has no REC row here)                                                                                                                                      |
| 016           | 8.1                                                                                                                                                                                       |
| 017           | 1.1, 1.2, 2.1, 2.2                                                                                                                                                                        |
| 018           | e2e/comments.spec.ts                                                                                                                                                                      |
| 019           | 2.2, 2.4                                                                                                                                                                                  |
| 020           | 10.2 (removed ids). Offers hidden during a session and 390 px coverage: outside REC-10                                                                                                    |
| 021           | not in this block (REC-04/05 check bar states)                                                                                                                                            |
| 022           | 7.1                                                                                                                                                                                       |
| 023           | 10.2                                                                                                                                                                                      |
| 024           | 2.1                                                                                                                                                                                       |
| 025           | 7.3                                                                                                                                                                                       |
| 026           | e2e phone-run.spec.ts                                                                                                                                                                     |
| 027           | 2.5, 2.6                                                                                                                                                                                  |

## Ideas

- Folded focus topics (`recall-topics-more`, `recall-sheet-more`), `recall-strip-back`, `recall-exit` keeps a running session, plain `/recall` resumes a session.

## Test Scenarios

### 1. REC-01 Routes and scope choice

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 @REQ-REC-01 routes preselect the scope and topic rows navigate

**File:** `tests/e2e/recall-setup.spec.ts`

**Steps:**

1. Guest, desktop. From api.recallIndex() pick a topic T, another topic U and a chapter C. goto recall/all - expect: topic('all') has aria-pressed=true - expect: pool data-value = number of index cards - expect: dueSwitch is not checked
2. goto recall/due - expect: dueSwitch is checked although nothing is due - expect: start is disabled with data-value=0
3. goto recall/<T> - expect: topic(T) aria-pressed=true and topic('all') aria-pressed=false - expect: pool data-value = cards of T
4. goto recall/ch/<C> - expect: chapterRow(C) visible with aria-pressed=true - expect: pool data-value = cards of C
5. Click topic(U) (assert visible first) - expect: URL ends with /recall/<U> - expect: topic(U) aria-pressed=true - expect: pool data-value = cards of U - expect: chapterRow(C) has count 0 - expect: Mutant: Recall.tsx `due: a === 'due'` → `due: false`

#### 1.2. 1.2 @REQ-REC-01 @responsive phone picker opens the sheet; a row navigates and closes it

**File:** `tests/e2e/recall-phone.spec.ts`

**Steps:**

1. Phone guest. goto recall - expect: picker visible with data-state=closed - expect: topicList has count 0 - expect: sheet has count 0
2. Click picker - expect: sheet visible - expect: picker data-state=open - expect: sheetTopic('all') aria-pressed=true
3. Click sheetTopic(T), T from the API - expect: URL ends with /recall/<T> - expect: sheet has count 0 - expect: picker data-state=closed - expect: pool data-value = cards of T - expect: Mutant: Recall.tsx remove `setSheet(false)` from `go`

### 2. REC-02 Setup of a scope

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2.1 @REQ-REC-02 four counters add up and «Знаю» never counts a due card

**File:** `tests/e2e/recall-setup.spec.ts`

**Steps:**

1. Account (authedPage). Topic T with n cards: rateCard A=5, B=3, C=1 - expect: all three calls succeed
2. goto recall/<T> - expect: pool: data-value=n, data-new=n-3, data-due=1, data-later=2, data-learning=1 - expect: learning data-value=1, know data-value=1 - expect: new + due + learning + know = n - expect: hero data-value=1 and dueSwitch checked
3. page.clock.install at now + 15 days, goto recall/<T> - expect: pool data-due=3, data-new=n-3 - expect: know data-value=0 and learning data-value=0 - expect: hero data-value=3 - expect: Mutant: RecallSession.tsx recallBuckets: move the `tier(p.rating) === 2` → know branch above `p.dueAt <= now`

#### 2.2. 2.2 @REQ-REC-02 presets: default core, a change of count or switch drops it, quick as fallback

**File:** `tests/e2e/recall-setup.spec.ts`

**Steps:**

1. Guest. T = topic with coreN < 10 core cards and at least 21 cards. goto recall/<T> - expect: preset('core') data-state=on, data-value=coreN - expect: start data-value=coreN
2. Click preset('all') - expect: preset('all') data-state=on, preset('core') data-state=off - expect: start data-value=10
3. Click count('20'), then preset('new') - expect: after count: no preset has data-state=on and start data-value=20 - expect: after preset: preset('new') data-state=on, start data-value=20
4. Click dueSwitch - expect: no preset has data-state=on - expect: start data-value=0
5. goto recall/ch/<chapter with m cards and no core card> - expect: preset('core') disabled with data-value=0 - expect: preset('quick') data-state=on - expect: start data-value=min(10, m) - expect: Mutant: Recall.tsx remove `presetStore.set(null)` in the count onClick

#### 2.3. 2.3 @REQ-REC-02 start takes exactly N cards and is disabled on an empty pool

**File:** `tests/e2e/recall-setup.spec.ts`

**Steps:**

1. Guest. T = the topic of 2.2 (n >= 21). goto recall/<T>, click preset('all') - expect: count('10') aria-pressed=true - expect: start data-value=10
2. Click count('all') - expect: start data-value=n
3. Click count('20') - expect: start data-value=20
4. Click start - expect: card visible - expect: progress data-total=20 - expect: scope data-key=<T> - expect: Mutant: Recall.tsx onClick of recall-start: `count ? startList.slice(0, count) : startList` → `startList`
5. goto recall/due (reload, nothing due) - expect: start disabled with data-value=0

#### 2.4. 2.4 @REQ-REC-02 caught-up page: weak quiz link and next new cards

**File:** `tests/e2e/recall-setup.spec.ts`

**Steps:**

1. Account. T with more than 10 cards: rateCard one card with 5. goto recall/<T> - expect: caughtUp visible, setup has count 0 - expect: pool data-due=0, data-new=n-1; know data-value=1 - expect: nextNew data-value=10 - expect: weakQuiz data-key=<T>
2. Click weakQuiz - expect: URL ends with /quiz/<first catalog section of T>
3. goto recall/<T>, click nextNew - expect: card visible - expect: progress data-total=10 - expect: last data-state=new - expect: Mutant: Recall.tsx `all.fresh.slice(0, NEW_BATCH)` → `all.fresh`

#### 2.5. 2.5 @REQ-REC-02 the setup asks only the index; card text comes with the session

**File:** `tests/e2e/recall-setup.spec.ts`

**Steps:**

1. Guest. urls = recordUrls(page, '/api/recall/'). goto recall/<T> - expect: start visible and enabled - expect: expect.poll: urls contain /recall/index - expect: no url contains /recall/cards
2. Click start - expect: card visible - expect: expect.poll: urls contain /recall/cards - expect: Mutant: Recall.tsx Recall(): add `void fetchRecallCards(qc, getLang());` to the component body

#### 2.6. 2.6 @REQ-REC-02 @responsive phone: the settings row opens and start stays on the first screen

**File:** `tests/e2e/recall-phone.spec.ts`

**Steps:**

1. Phone guest. goto recall - expect: pool visible with data-value = number of index cards; know data-value=0 - expect: setToggle data-state=closed - expect: preset('core') and count('10') have count 0
2. Click setToggle - expect: setToggle data-state=open - expect: preset('core'), dueSwitch and count('10') visible
3. Without scrolling, check the page and the start button - expect: document.scrollingElement.scrollHeight > innerHeight - expect: start toBeInViewport({ ratio: 1 }) - expect: Mutant: quiz.css `.qz-bar { position: fixed }` → `position: static` (walked: the button moves to 886 px on an 800 px screen)

### 3. REC-03 Order of cards

**Seed:** `tests/seed.spec.ts`

#### 3.1. 3.1 @REQ-REC-03 due first (lowest rating first), then new, then the rest

**File:** `tests/e2e/recall-session.spec.ts`

**Steps:**

1. Account. Chapter with n >= 6 cards, c1, c2, c3 = first three in index order. rateCard c1=3, c2=1, c3=5 - expect: all three calls succeed
2. page.clock.install at now + 4 days, goto recall/ch/<C> - expect: pool data-due=2 - expect: dueSwitch checked
3. Click dueSwitch (off), preset('all'), count('all') - expect: start data-value=n
4. Click start, then session() rating all n cards with 5 and collect the ids - expect: ids[0] = c2, ids[1] = c1 - expect: ids[n-1] = c3 - expect: ids[2..n-2] are the other cards of the chapter (compare as sets) - expect: Mutant: Recall.tsx remove the `due.sort(...)` line

#### 3.2. 3.2 @REQ-REC-03 the recall-last tag of reviewed and new cards

**File:** `tests/e2e/recall-session.spec.ts`

**Steps:**

1. Account. Chapter with at least 6 cards: rateCard five of them with 1, 2, 3, 4, 5. goto recall/ch/<C> - expect: pool data-due=1
2. Click dueSwitch (off), preset('all'), count('all'), start - expect: card visible
3. For every card read data-key, last data-state, data-value and text, then rateNext(5) - expect: rated cards: data-state=reviewed and data-value = the rating sent - expect: an unrated card: data-state=new without data-value - expect: text(2) = text(3); text(4) = text(5); text(1), text(2), text(4) and the new tag are all different - expect: Mutant: RecallSession.tsx tier `rating >= 4 ? 2` → `rating > 4 ? 2`

### 4. REC-06 XP of a due card (guest)

**Seed:** `tests/seed.spec.ts`

#### 4.1. 6.1 @REQ-REC-06 «Частково» / «Знаю» give no XP before the day and XP again once due (parametrized: rating 3 / 3 days, rating 5 / 14 days)

**File:** `tests/e2e/recall-xp.spec.ts`

**Steps:**

1. Guest, page.clock.install 2027-02-01T12:00+02:00. Chapter with exactly 1 card X. goto recall/ch/<C>, click start, rateNext(rating) - expect: readGuest xpLog has exactly 1 entry with reason=recall and refId=X, amount 3 (rating 3) or 5 (rating 5)
2. setSystemTime to the rating time + days - 1 hour; goto recall/ch/<C>; click caughtSetup, then start; rateNext(rating) - expect: before the click on caughtSetup: caughtUp visible - expect: result shown - expect: still exactly 1 recall entry for X
3. setSystemTime to the step 2 time + days + 1 hour (the second rating moved the due date); goto recall/ch/<C> - expect: hero data-value=1
4. Click start, rateNext(rating) - expect: 2 recall entries for X, the new one with the same amount - expect: xpGain visible - expect: Mutant: items.ts applyRecall: drop `(!prev || prev.dueAt <= clock.now) &&`

#### 4.2. 6.2 @REQ-REC-06 a «Не знаю» card pays again on the next local day, not before midnight

**File:** `tests/e2e/recall-xp.spec.ts`

**Steps:**

1. Guest, page.clock.install 2027-02-01T23:00+02:00 (context zone Europe/Kyiv). Chapter with 1 card X. goto recall/ch/<C>, start, rateNext(1) - expect: 1 recall entry for X in xpLog
2. setSystemTime 2027-02-01T23:59+02:00; goto recall/ch/<C>; start; rateNext(1) - expect: still 1 recall entry for X
3. setSystemTime 2027-02-02T00:01+02:00; goto recall/ch/<C>; start; rateNext(1) - expect: 2 recall entries for X - expect: Mutant: items.ts xpAllowed `lastXpDate < today` → `lastXpDate <= today`

### 5. REC-07 Session result

**Seed:** `tests/seed.spec.ts`

#### 5.1. 7.1 @REQ-REC-07 finishing early shows the counts, XP, weak cards and the AI-soon row

**File:** `tests/e2e/recall-result.spec.ts`

**Steps:**

1. Guest. goto recall - expect: aiSoon has count 0
2. Click start - expect: card visible - expect: aiSoon has count 0
3. rateNext(5) = K, rateNext(3) = P, rateNext(1) = D - expect: finish visible and enabled
4. Click finish - expect: doneCount data-value=3 - expect: knowCount data-value=1 and data-total=3 - expect: scale know / partly / dontknow each data-value=1, data-total=3 - expect: xpGain data-value = sum of all amounts in the guest xpLog - expect: aiSoon visible - expect: Mutant: RecallSession.tsx `xp: s.xp + r.xpGained` → `xp: r.xpGained`
5. Read the weak rows; look P and D up in api.recallCards() - expect: lowRows has count 2; lowRow(K) count 0 - expect: lowRow(P): data-value=3, data-state=partly, contains «3 дні» - expect: lowRow(D): data-value=1, data-state=dont, does not contain «3 дні» - expect: each theory link href = /kb/<topicId>/<chapterId> of its card

#### 5.2. 7.2 @REQ-REC-07 after the last card the result counts a returned card once; no redo without weak cards

**File:** `tests/e2e/recall-result.spec.ts`

**Steps:**

1. Guest. Chapter with exactly 1 card X. goto recall/ch/<C>, click start - expect: card data-key=X
2. rateNext(1) - expect: card data-key=X again, data-state=front
3. rateNext(5), without clicking finish - expect: done visible - expect: finish has count 0 - expect: doneCount data-value=1; knowCount data-value=1, data-total=1 - expect: scale dontknow data-value=0 - expect: lowRows and redo have count 0; again visible - expect: Mutant: RecallSession.tsx ResultView `finalRatings(s.got)` → `s.got`

#### 5.3. 7.3 @REQ-REC-07 the verdict follows the share of «Знаю» at the 50 % and 80 % borders

**File:** `tests/e2e/recall-result.spec.ts`

**Steps:**

1. Guest with the donate offer dismissed. goto recall, start, session([3]) - expect: knowCount 0 of 1; remember verdict text LOW
2. Click again, click nextNew, session([5, 3]) - expect: knowCount 1 of 2 (average 4.0); verdict text MID differs from LOW
3. Click again, click nextNew, session([5]) - expect: knowCount 1 of 1; verdict text HIGH differs from LOW and MID
4. Click again, click nextNew, session([5, 5, 5, 5, 3]) - expect: knowCount 4 of 5; verdict = HIGH
5. Click again, click nextNew, session([5, 5, 5, 3]) - expect: knowCount 3 of 4; verdict = MID - expect: Mutant: RecallSession.tsx verdictKey `share >= 0.8` → `share > 0.8` (also `>= 0.5` → `> 0.5`)

#### 5.4. 7.4 @REQ-REC-07 redo takes the weak cards only; «Ще сесія» and «До дашборду» leave the result

**File:** `tests/e2e/recall-result.spec.ts`

**Steps:**

1. Guest with the donate offer dismissed. goto recall, start, session([5, 3, 1]) = K, P, D - expect: redo visible with data-value=2
2. Click redo - expect: card visible - expect: progress data-total=2 - expect: card data-key is P or D
3. session([5, 5]) and collect the ids - expect: ids as a set = {P, D} - expect: redo has count 0
4. Click again - expect: done has count 0 - expect: caughtUp visible - expect: Mutant: RecallSession.tsx `shuffled(low.map(` → `shuffled(finals.map(`
5. Click nextNew, session([3]), click toDashboard, then the nav-recall link - expect: after toDashboard the URL ends with /dash - expect: on Recall: done has count 0 and caughtUp visible

### 6. REC-08 Menu badge

**Seed:** `tests/seed.spec.ts`

#### 6.1. 8.1 @REQ-REC-08 the badge equals the due cards and is hidden at 0

**File:** `tests/e2e/recall-badge.spec.ts`

**Steps:**

1. Account (authedPage, on /dash). Wait for nav-recall link - expect: dueBadge has count 0
2. rateCard A=5, goto recall - expect: caughtUp visible - expect: dueBadge has count 0
3. rateCard B=1, C=1, D=3; goto recall - expect: pool data-due=2 - expect: dueBadge data-value=2
4. page.clock.install at now + 4 days, goto recall - expect: dueBadge data-value=3 - expect: pool data-due=3 - expect: Mutant: Layout.tsx SideLink `{!!due && (` → `{due !== undefined && (`

### 7. REC-09 Progress by topic

**Seed:** `tests/seed.spec.ts`

#### 7.1. 9.1 @REQ-REC-09 rows per rated topic with score, link and the weakest marked; hidden before a rating

**File:** `tests/e2e/recall-progress.spec.ts`

**Steps:**

1. Account. goto recall - expect: setup visible - expect: progressToggle and progressRows have count 0
2. Pick topics X (small) and Y (large) so that round(100/nX) != round(100/nY). rateCard X: 5 and 1; Y: 3 and 3. goto recall - expect: progressRows has count 2; data-key order is [Y, X] (weakest first)
3. Read both rows - expect: X: data-value=2, data-total=nX, data-due=1, text ends with round(100 * 1 / nX) - expect: Y: data-value=2, data-total=nY, data-due=0, text ends with round(100 * 1 / nY) - expect: Y link data-state=weak; X link has no data-state
4. Click the link in progressRow(X) - expect: URL ends with /recall/<X> - expect: pool data-value=nX - expect: Mutant: Recall.tsx `const hot = r.topicId === weakRecall` → `!== weakRecall`

### 8. REC-10 No intro block

**Seed:** `tests/seed.spec.ts`

#### 8.1. 10.1 @REQ-REC-10 @responsive the phone shows three how-to steps until the first rating

**File:** `tests/e2e/recall-phone.spec.ts`

**Steps:**

1. Phone guest. goto recall - expect: setup.getByRole('listitem') has count 3
2. Click start, rateNext(1) - expect: card visible
3. Click finish, then again - expect: setup visible - expect: hero data-value=1 - expect: setup.getByRole('listitem') has count 0 - expect: Mutant: Recall.tsx `Object.keys(cardProgress).length === 0 &&` → `true &&`

#### 8.2. 10.2 @REQ-REC-10 no intro ids; one h1 on the setup, session and result

**File:** `tests/e2e/recall-setup.spec.ts`

**Steps:**

1. Guest, desktop. goto recall - expect: setup visible - expect: recall-subtitle, recall-intro and recall-settings have count 0 - expect: page.locator('h1') has count 1
2. Click start - expect: card visible - expect: page.locator('h1') has count 1
3. rateNext(5), click finish - expect: done visible - expect: page.locator('h1') has count 1 - expect: Mutant: Recall.tsx remove the `<h1 className="sr-only">` of the `active && !a` branch
