# Phase 3, landing block: removed question, home by focus, guest landing, headings and fields

## Application Overview

Covers QUIZ-20, GEN-13, GEN-16 and NFR-13 (checklist QUIZ-044, QUIZ-045, KB-016, RECALL-023, SHELL-021, DASH-018, DASH-026, DASH-047). App: http://localhost:4273, uk UI, path routes. 15 scenarios. The default state is a returning guest unless a scenario says otherwise.

## Prerequisites (main session writes these in src/ before the generator runs)

1. `src/helpers/network.ts`: `export type Fault = 500 | 404 | 'abort' | { delayMs: number }`. In `breakApi`: `if (fault === 404) return route.fulfill({ status: 404, json: { error: 'not_found', message: 'Unknown question' } });`. This is the body of `apps/api/src/routes/quiz.ts`, confirmed live: POST /api/quiz/check with `{questionId:'no-such',choice:0}` answers 404 with exactly it. Use as `const restore = await breakApi(page, 'quiz/check', 404)` and call `restore()` right after `quiz-question-removed` shows.
2. `src/helpers/storage.ts`: `seedFocus(page: Page, focus: { topics: string[]; level?: 'junior' | 'middle' | 'senior' }): Promise<void>`. It adds a `page.addInitScript` that writes, only when `qa-hub-focus` is absent, `qa-hub-focus` = `{track:'manual', level: level ?? 'middle', topics, scope:'focus'}` and `qa-hub-tour-v1` = `{"stage":"done"}`. "Only when absent" keeps a «Усі теми» choice across `goto`. Needs `test.use({ visitor: 'new' })`, because the `returning` fixture writes `skipped` on every load.
3. `QuizPage`: `removed = page.getByTestId('quiz-question-removed')`; `liveRegion = this.question.locator('[aria-live="polite"]')` (it has no test id); `topicTab(key: 'focus' | 'all') = byTestId(page, 'quiz-topic-tab', key)`; `topicTabs = page.getByTestId('quiz-topic-tab')`. Existing members used: `level`, `section`, `progress`, `question`, `options`, `verdict`, `xpGain`, `results`, `resultTotal`. Widen the `level()` key type with `'focus'`.
4. `ProfilePage`: `focusScope = page.getByTestId('profile-focus-scope')` (`data-value` = `focus|all`); `focusScopeOption(key: 'focus' | 'all') = byTestId(page, 'profile-focus-scope-option', key)`; `focusEdit = page.getByTestId('profile-focus-edit')`.
5. New `src/pages/landing-page.ts` plus fixture `landing`: `root` (`guest-home`), `start` (all `guest-home-start`), `demo` (`landing-demo`), `stats` (`landing-stats`), `stat(key: 'questions'|'cards'|'articles'|'topics')` (`landing-stat`), `steps` (`guest-home-step`), `login` (`landing-login`), `authorCard` (`author-card`), `stickyCta` (`landing-sticky-cta`), `controls = root.locator('a, button')`, `animationCount(): Promise<number>` (`document.getAnimations().length`).
6. `Shell`: `headings = page.getByRole('heading', { level: 1 })` (whole page; `viewTitle` looks only inside `main`); `viewportMeta(): Promise<string>` (content of `meta[name=viewport]`).
7. `KbPage` / a helper: `fontSizes(locator: Locator): Promise<string>` returning computed `font-size` (`evaluate`), usable for any field. Existing: `kb.search`, `bugDialog.text` (`bug-text`), `bugDialog.open()`. Add `quiz.sheetSearch` (`quiz-sheet-search`), `quiz.topicPicker` (`quiz-topic-picker`), and on `ProfilePage` `nameOpen` (`profile-name-open`), `zone` (`profile-zone`). `AuthPage` email field `auth-email` if it has no member yet.
8. Phone layout: run in project `desktop` with `test.use({ device: 'phone', viewport: { width: 390, height: 844 } })`, as `kb-phone.spec.ts` does. No `@responsive` tag, no `test.skip`.

## Corrections by the main session

These win over the rest of the plan. The prerequisites are written; names that differ from the list above:

- `breakApi(page, 'quiz/check', 404)`; `seedFocus(page, { topics, level })` (src/helpers/storage.ts).
- `quiz.removed`, `quiz.liveRegion`, `quiz.topicTabs` (no `topicTab(key)`: with a focus there are 2, without one 0),
  `quiz.level('focus')`, `quiz.topicPicker`, `quiz.sheetSearch`.
- `profile.focusScope`, `profile.focusEdit`, `profile.nameOpen`, `profile.zone`, and `profile.chooseScope('all' | 'focus')`,
  which opens the profile, clicks the option and checks the switch.
- `landing` (`src/pages/landing-page.ts`): `root`, `start`, `demo`, `stats`, `stat(key)`, `steps`, `login`,
  `authorCard`, `stickyCta`, `controls`, `animations()` (the names of every CSS animation of the landing: `[]`).
- `shell.headings`, `shell.viewport` (the meta tag: `not.toHaveAttribute('content', /maximum-scale|user-scalable/)`),
  `shell.fieldSizes()` (the distinct font sizes of every input, textarea and select on the page: `['16px']`),
  `shell.smallestSide(landing.controls)`, `shell.expectAboveTabbar(control)`, `shell.sidewaysScroll()`.

Scenarios:

1. S1: a guest's XP is counted in the browser, so it can be wrong even with an injected 404: `shell.totalXp()` is 0
   after the question was removed and more than 0 after the right answer. After that answer `quiz.removed` is
   gone (count 0) in step 3. Take the total from `quiz.progress` before the fault, do not write 10 twice.
2. S3: the first guest chapters have no Практика or one question in it, so use the Тест step of
   `chapterOf(course, 'full')` with a signed-in `user` (`signIn(user)`): `gotoStep(id, 'test')`.
   Mutants and expectations stay the same (one `choose` serves both steps).
3. S4, S5, S6 go to `tests/e2e/focus-scope.spec.ts` with `test.use({ visitor: 'new' })`. The label of the topic block:
   assert `toContainText('по темах фокусу')` / `not.toContainText('фокусу')`. For the readiness use
   `dashboard.readiness` `data-value` through `numberValue`, read after the rows have settled.
4. S7: `landing.animations()` is `[]`; the order of the steps comes from `attrs(landing.steps, 'data-key')`.
   Reduced motion has no scenario: there is no animation to reduce.
5. S9: `expect(await landing.controls.count()).toBeGreaterThan(0)` first; then `shell.smallestSide(landing.controls)` ≥ 44.
6. S10–S14 go to `tests/e2e/a11y.spec.ts` instead of headings.spec.ts. S13: hold the request with
   `holdRequests(page, /\/quiz\/check$/)`. S14: on every screen assert the named field visible, then
   `expect(await shell.fieldSizes()).toEqual(['16px'])`.
7. No `stickyCta`: `landing-sticky-cta` is not an id of the app any more, so its absence proves nothing. S9 scrolls to
   the author card instead and checks that the one `landing.start` left the screen.
8. The review view has two h1 (finding 1): reported as an app defect, no test until it is fixed.
9. After the review, S13: the answer is wrong on purpose, and the live region must contain the right option's
   text without backticks (`QuestionCard.tsx`, `announced`); "not empty" let a region that always says
   «Правильно» pass (mutant NFR-13-10).

## Ambiguities and findings (app vs requirement)

1. **Likely app defect (QUIZ-044):** the quiz review view («Розібрати N», `quiz-review-view`) has TWO `h1`: the hidden «Тести» (Quiz.tsx:133) and `h1.qz-rvt` «Розібрати 1» (QuizResults.tsx:465). Seen live. The requirement says exactly one in every state. The brief lists setup, run and results, so S10 covers those three only. A review-view assertion would be red. Owner's decision: file a bug or narrow the wording.
2. **GEN-16 matrix row is out of date:** it says 5 `guest-home-step` and a `landing-sticky-cta` that appears and hides, with reduced-motion. The app (F19-A, GuestHome.tsx) and checklist DASH-026 have three steps (`quiz|setup|recall`), no sticky button and no animations. The plan follows the checklist; COVERAGE.md needs the edit.
3. **RECALL-023** names the hidden h1 "Active Recall". The app's uk h1 is «Картки» (nav.recall). The plan asserts the count, not the text.
4. **DASH-018 "Recall widens":** with a focus, Recall narrows only the topic rows (the others sit behind `recall-topics-more`, «Інші теми · 19»). The `all` row and `recall-pool` count all 607 cards under either scope. The plan proves the rows.
5. The knowledge-base phone tabs read the focus without the scope (KnowledgeBase.tsx:277), so «Усі теми» does not change them. DASH-018 does not name the KB; no scenario.
6. **S9 (landing on a phone) was not walked.** `project: phone` runs only `@responsive` tests, so `seed-new` gives "seed test not found" there, and the `returning` seed rewrites the focus on each load. The steps come from checklist DASH-026 and test-ids.md. To fix for later runs: tag `tests/seed-new.spec.ts` `@responsive`. Field sizes were walked on project `phone` with `seed.spec.ts` (all 16px: kb-search, quiz-sheet-search, auth fields, profile-name-input, profile-zone, bug-text).
7. QUIZ-20 "no XP": with an injected 404 the server never gets the answer, so a server XP check could not fail. The plan asserts no `quiz-verdict` and no `quiz-xp-gain`. That the 404 comes from the real route was checked by hand, above.
8. The course branch drops the question without recording anything; one practice scenario (S3). Курс «Тест» and the Fail run share the same `choose`, so no extra scenarios.

## Checklist ids

QUIZ-045 → S1, S2, S3. DASH-047 → S4. DASH-018 → S4, S5 (scope), S6 (`/dash?focus=edit`); the removed `focus-others` / `focus-bar` need no test. DASH-026 → S7, S8, S9, S15 (the signed-in clause); its first-run flow, `guest-home-start` href, results and wizard are already in onboarding.spec.ts. QUIZ-044 → S10, S13. KB-016 → S11. RECALL-023 → S12. SHELL-021 → S14.

Order below: QUIZ-20 (S1–S3), GEN-13 (S4–S6), GEN-16 (S7–S9, S15), NFR-13 (S10–S14).

## API tests

None. Every claim here is about what the user sees. The server's 404 for an unknown question is a candidate under Ideas.

## Ideas (beyond the requirements, the user decides)

- tests/api: POST /quiz/check with an unknown `questionId` → 404 `not_found`; this pins the contract that S1–S3 inject.
- A one-question run whose only question is removed returns to the setup screen.
- KB phone tabs with scope «Усі теми».

## Test Scenarios

### 1. QUIZ-20 Question removed during a run

**Seed:** `tests/seed.spec.ts`

#### 1.1. S1 @REQ-QUIZ-20 a removed question is dropped and the run goes on without a verdict

**File:** `tests/e2e/quiz-removed.spec.ts`

**Steps:**

1. Returning guest. Take a section id from `catalog`, `quiz.gotoQuick(sectionId)`. Remember `currentQuestionId()`. - expect: `quiz.progress` has data-value 1 and data-total 10
2. `breakApi(page, 'quiz/check', 404)`, then click the first option. - expect: `quiz.removed` is visible - expect: `quiz.progress` has data-value 1 and data-total 9 - expect: `quiz.question` data-key is not the removed id - expect: `quiz.verdict` and `quiz.xpGain` have count 0 - expect: `quiz.error` has count 0
3. Call `restore()`, then `quiz.answerCorrectly(api)`. - expect: The verdict is `correct` (the run is usable). Mutant: Quiz.tsx `choose`, `e.status === 404` → `e.status === 410` (the error shows and `quiz.removed` never appears).

#### 1.2. S2 @REQ-QUIZ-20 a removed last question ends the run without it

**File:** `tests/e2e/quiz-removed.spec.ts`

**Steps:**

1. `user` fixture, `signIn(user)`, `quiz.goto(sectionId)`, `quiz.startRun('10')`, `sent = recordApiRequests(page, 'me/quiz/finish')`. Skip and go next 9 times. Remember the id of question 10. - expect: `quiz.progress` data-value 10, data-total 10
2. `breakApi(page, 'quiz/check', 404)`, click the first option, call `restore()`. - expect: `quiz.results` is visible - expect: `quiz.resultTotal` shows 9 (read it the way the existing quiz results specs do) - expect: `expect.poll(() => sent.length)` is 1 - expect: `sent[0].body.questionIds` has 9 ids and does not contain the removed id. Mutant: Quiz.tsx `choose`, `finish(ids)` → `finish(run.ids)`; second mutant: `run.i >= ids.length` → `run.i > ids.length`.

#### 1.3. S3 @REQ-QUIZ-20 course practice drops a removed question too

**File:** `tests/e2e/quiz-removed.spec.ts`

**Steps:**

1. Returning guest. `courseStep.gotoStep(course[0].id, 'practice')`. Read `courseStep.counter` data-total as N and the question id. - expect: `courseStep.practice` is visible, counter data-value 1
2. `breakApi(page, 'quiz/check', 404)`, click the first option. - expect: `quiz.removed` is visible - expect: counter data-value 1, data-total N-1 - expect: `quiz.question` data-key differs from the removed id - expect: `quiz.verdict` and `quiz.xpGain` have count 0. Mutant: CourseStep.tsx `choose`, `e.status === 404` → `e.status === 410`.

### 2. GEN-13 Home, quiz setup and Recall by focus scope

**Seed:** `tests/seed.spec.ts`

#### 2.1. S4 @REQ-GEN-13 «Усі теми» widens the home rows, label and readiness, and back

**File:** `tests/e2e/focus-scope.spec.ts`

**Steps:**

1. `visitor: 'new'`. Topics A (small) and B from `singleSectionTopics(catalog)`. `finishRun(api, user.token, A.sectionId, {right: ~60 % of A's questions, wrong: 0})` and `finishRun(api, user.token, B.sectionId, {right: 5, wrong: 0})`. `seedFocus(page, {topics:[A.topicId], level:'senior'})`, `signIn(user)`, `dashboard.goto()`. - expect: `dashboard.topicRows` has exactly A (`topicTable()` keys) - expect: `dashboard.topics` contains text «по темах фокусу» - expect: `dashboard.readiness` data-value > 0; remember it as F
2. `profile.goto()`, click `profile.focusScopeOption('all')`. - expect: `profile.focusScope` data-value `all`
3. `dashboard.goto()`. - expect: Row keys are A and B (order not asserted) - expect: `dashboard.topics` contains «по темах ·» and not «фокусу» - expect: readiness data-value is lower than F
4. `profile.goto()`, click `focusScopeOption('focus')`, `dashboard.goto()`. - expect: Only the A row, readiness F again. Mutant: apps/web/src/lib/focus.ts `activeFocus`, `s.scope === 'focus'` → `true`.

#### 2.2. S5 @REQ-GEN-13 the scope switch widens the quiz setup and Recall, and back

**File:** `tests/e2e/focus-scope.spec.ts`

**Steps:**

1. Guest, `visitor: 'new'`. B = a `singleSectionTopics` topic that has Recall cards (e.g. the first such one), A = another one. `seedFocus(page, {topics:[A.topicId]})`. Open `/quiz`, `quiz.openFilters()`. - expect: `quiz.topicTab('focus')` is visible - expect: `quiz.level('focus')` is visible with aria-pressed true - expect: `quiz.section(B.sectionId)` has count 0
2. `recall.goto()`. - expect: `recall.topic(A.topicId)` visible - expect: `recall.topic(B.topicId)` count 0
3. `profile.goto()`, click `focusScopeOption('all')`; open `/quiz` with filters, then `recall.goto()`. - expect: Quiz: `quiz.section(B.sectionId)` visible, `quiz.topicTabs` count 0, `quiz.level('focus')` count 0 - expect: Recall: `recall.topic(B.topicId)` visible
4. `profile.goto()`, click `focusScopeOption('focus')`; check `/quiz` and `recall` again. - expect: `quiz.section(B.sectionId)` and `recall.topic(B.topicId)` have count 0. Mutant: Profile.tsx `choose`, remove `setFocusScope(scope)`; for Recall alone: Recall.tsx `activeFocus(useFocus())` → `useFocus().focus`.

#### 2.3. S6 @REQ-GEN-13 «Змінити» on the profile opens the focus setup with the saved topics

**File:** `tests/e2e/focus-scope.spec.ts`

**Steps:**

1. Guest, `visitor: 'new'`, `seedFocus(page, {topics:[sqlLike.topicId]})` (one topic from `singleSectionTopics`). `profile.goto()`. - expect: `profile.focusTopics` data-value 1 - expect: `profile.focusEdit` is visible
2. Click `profile.focusEdit`. - expect: URL ends `/dash?focus=edit` - expect: `focus.setup` is visible and `focus.heading` is focused - expect: `focus.ticked` count 1 and `focus.topic(id)` has data-state on. Mutant: Profile.tsx `to="/dash?focus=edit"` → `to="/dash"`.

### 3. GEN-16 Guest landing

**Seed:** `tests/seed-new.spec.ts`

#### 3.1. S7 @REQ-GEN-16 first visit of / and /dash shows the short static landing

**File:** `tests/e2e/landing.spec.ts`

**Steps:**

1. `visitor: 'new'` guest. `page.goto('')`, then `dashboard.goto()`; check both. - expect: `landing.root` visible, `shell.topbar`, `shell.sidebar` and `shell.accountGuest` visible - expect: `landing.demo` and `landing.authorCard` visible - expect: `landing.login` has href `/login?next=%2F`
2. Read the steps. - expect: `landing.steps` data-keys equal ['quiz','setup','recall'] (copied from test-ids.md and the walk)
3. Scroll `landing.authorCard` into view. - expect: `landing.start` count 1 (one yellow button, none at the end) - expect: `landing.stickyCta` count 0 - expect: `landing.animationCount()` is 0. Mutant: GuestHome.tsx, add a second `guest-home-start` link after the steps.

#### 3.2. S8 @REQ-GEN-16 landing numbers equal the catalogue

**File:** `tests/e2e/landing.spec.ts`

**Steps:**

1. `visitor: 'new'` guest, `dashboard.goto()`. Take the `catalog` fixture. - expect: `landing.stats` is visible
2. Compare each `landing.stat(key)` data-value. - expect: questions = `catalog.questions.length` - expect: cards = `catalog.recallCards.length` - expect: articles = sum of `catalog.chapters[].articleCount` - expect: topics = `catalog.topics.length` (four values; walk saw 2584/607/661/20, do not hard-code). Mutant: GuestHome.tsx `['topics', catalog?.topics.length]` → `catalog?.sections.length`.

#### 3.3. S9 @REQ-GEN-16 on a phone the hero button sits above the tab bar and targets are 44 px (not walked)

**File:** `tests/e2e/landing.spec.ts`

**Steps:**

1. `visitor: 'new'`, `device: 'phone'`, viewport 390x844. `dashboard.goto()`. - expect: `landing.root` and `shell.tabbar` visible - expect: `shell.link('dash')` has aria-current page
2. `shell.expectAboveTabbar(landing.start)`. - expect: The hero button is fully in view, above the tab bar, at least 44 px high
3. For every `landing.controls` element read the bounding box. - expect: The list is not empty; every width and height >= 44 - expect: `shell.sidewaysScroll()` is 0. Mutant: styles/landing.css, shrink `.ln-more` min-height below 44 px (take the exact rule from the file). If a control is really smaller, report it; do not loosen the assertion.

#### 3.4. S15 @REQ-GEN-16 a signed-in account without progress never sees the landing

**File:** `tests/e2e/landing.spec.ts`

**Steps:**

1. `visitor: 'new'`, `signIn(user)` (fresh account), `dashboard.goto()`. - expect: `shell.account` is visible - expect: `dashboard.root` is visible - expect: `landing.root` count 0. Mutant: DashboardEntry.tsx, `gate && wizardFrom === null && !signedIn` → drop `&& !signedIn`.

### 4. NFR-13 Headings, live region, zoom and field size

**Seed:** `tests/seed.spec.ts`

#### 4.1. S10 @REQ-NFR-13 quiz setup, run and results each have exactly one h1

**File:** `tests/e2e/a11y.spec.ts`

**Steps:**

1. Guest. `quiz.goto(sectionId)`. - expect: `quiz.setup` visible; `shell.headings` count 1
2. `quiz.startRun()`. - expect: `quiz.question` visible; `shell.headings` count 1
3. `quiz.skipQuestion()`, `quiz.finishRun()`. - expect: `quiz.results` visible; `shell.headings` count 1. Mutant: Quiz.tsx, delete the last `<h1 className="sr-only">{t.nav.quiz}</h1>`. The review view is excluded (finding 1).

#### 4.2. S11 @REQ-NFR-13 knowledge base home, chapter, article and search have one h1

**File:** `tests/e2e/a11y.spec.ts`

**Steps:**

1. Guest. `page.goto('kb')`. - expect: `kb.home` visible; `shell.headings` count 1
2. `kb.gotoChapter(topicId, chapterId)` for a chapter from `catalog` with 2+ articles, then the same with article index 1. - expect: In both, `shell.headings` count 1 and it is `kb.chapterTitle`
3. Fill `kb.search` with a word from the chapter title. - expect: `kb.searchResults` visible; `shell.headings` count 1 (the hidden «Пошук по базі знань»). Mutant: KnowledgeBase.tsx, change the chapter title `h1` (`kb-chapter-title`) to `h2`; or delete the search h1.

#### 4.3. S12 @REQ-NFR-13 Recall setup, session and result have one h1

**File:** `tests/e2e/a11y.spec.ts`

**Steps:**

1. Guest. `recall.goto()`. - expect: `shell.headings` count 1
2. `recall.startSession()`. - expect: card visible; `shell.headings` count 1
3. `recall.showAnswer()`, `recall.rateCard(5)`, click `recall.finish`. - expect: `recall.done` visible; `shell.headings` count 1. Mutant: Recall.tsx, delete the last `<h1 className="sr-only">{t.nav.recall}</h1>` (line 96).

#### 4.4. S13 @REQ-NFR-13 the live region is empty before the answer and gets the verdict only after quiz/check responds

**File:** `tests/e2e/a11y.spec.ts`

**Steps:**

1. Guest. `quiz.gotoQuick(sectionId)`. - expect: `quiz.liveRegion` count 1 and has empty text
2. `release = holdRequests(page, `${env.apiURL}quiz/check`)` (through a page-object/helper, no inline env in the spec if lint forbids it), `sent = recordUrls(page, 'quiz/check')`, click the first option. - expect: `expect.poll(() => sent.length)` is 1 - expect: `quiz.liveRegion` still has empty text - expect: `quiz.verdict` count 0
3. `release()`. - expect: `quiz.verdict` visible - expect: `quiz.liveRegion` count 1 and its text is not empty. Mutant: QuestionCard.tsx, `: '';` of `announced` → `: pending ? '…' : '';` (pass `pending` into scope), or mount the live `<p>` only when `a` is set.

#### 4.5. S14 @REQ-NFR-13 pinch zoom is allowed and fields are 16 px on a phone

**File:** `tests/e2e/a11y.spec.ts`

**Steps:**

1. `device: 'phone'`, viewport 390x844, `signIn(user)`. Open `page.goto('kb')`. - expect: `shell.viewportMeta()` contains neither `maximum-scale` nor `user-scalable=no` - expect: `kb.search` is visible with font-size 16px
2. `quiz.goto(sectionId)`, click `quiz.topicPicker`. - expect: `quiz.sheetSearch` visible, 16px
3. `profile.goto()`, click `profile.nameOpen`. - expect: `profile.zone` (select) visible, 16px
4. Close the dialog, `bugDialog.open()`. - expect: `bugDialog.text` (textarea) visible, 16px. Mutant: styles/app-forms.css:902, `font-size: 16px !important` → `15px !important`; for zoom: index.html viewport add `maximum-scale=1`.
