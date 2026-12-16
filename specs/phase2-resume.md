# Phase 2: resume (QUIZ-22, KB-07, CRS-12, FB-09 narrowed to QS-001)

## Corrections by the main session

These win over the rest of the plan. Checked against the app at `320dde4e`.

- The prerequisites exist; read them first: `src/helpers/quiz-run.ts` (`readSavedRun`,
  `writeSavedRun`), `src/helpers/network.ts` (`onlyJunior`), `src/helpers/course.ts` (`courseRecord(chapters, at)`,
  `importCourses(api, token, { playwright: … })`), `src/helpers/guest-storage.ts`
  (`seedGuestCourses`, `readGuest(page)` with `articlesRead`), `QuizPage` (`resume`, `resumeContinue`,
  `resumeDiscard`, `gotoQuick`, `openQuickInApp`), `KbPage` (`openArticles`, `switcher`, `toggleAll`,
  `gotoChapter`, `pick`, `nextIn`, `collapseIn`), `DashboardPage` (`continueCard`, `continueGo`,
  `continueBar`, `quickLinks`, `expectNoContinue()`). The fixture `course` is the Playwright course
  (`CourseChapter[]`), `catalog` the catalog.
- Tags go into `tag`, never into the title: `{ tag: ['@REQ-QUIZ-22'] }`. No UI words in asserts.
- The out-of-range deep link (Ambiguity 1) has no scenario: an app question.
- CC-1: also `continueGo` has the href before the click. A signed-in test takes `signIn(user)` after the
  import and before the first `goto`.
- CC-2, CC-3: an imported record needs all three maps: `{ questions: {}, cards: {}, articlesRead: { [id]: at } }`.
  The chapter `api-cs` is a stable content id; its article ids come from `api.chapter('api-cs')`.
- CC-3: also `continueGo` has the href of the second article of `api-cs` (the first one is read).
- CC-4: make the finished quiz with `finishRun(api, token, sectionId, { right: 3, wrong: 2 })`
  (src/helpers/runs.ts). The order by `boundingBox()`: each block starts at or below the bottom of the
  one before; `dash-topics` and `dash-cta` may stand side by side, so compare the card with both of
  them, and `addDate` with the card.
- CC-5 step 1: the skipped question is the first of `course[0]!.plain`.
- QF-2: call `onlyJunior` before `gotoQuick`.
- QR-5: read the saved run after the last answer, before `goNext()`.
- The `Mutant:` lines are for the main session, not steps.

## Application Overview

Four small requirements about continuing where you stopped. Walked live on http://localhost:4273 (uk UI, project `desktop`, seed `tests/seed.spec.ts`), as a guest and with one throwaway account (deleted). The server clock was not touched. No scenario needs the phone project or the server clock. Every scenario starts from a fresh browser context (empty localStorage and sessionStorage beyond the seed); signed-in ones use a fresh `user`.

## Prerequisites (main session, in `src/`, before the generator runs)

### QUIZ-22 / FB-09

1. `src/pages/quiz-page.ts`, new members:
   - `readonly resume: Locator` = `quiz-resume` (`data-value` answered, `data-total` run length)
   - `readonly resumeContinue: Locator` = `quiz-resume-continue`
   - `readonly resumeDiscard: Locator` = `quiz-resume-discard`
   - `gotoQuick(sectionId: string): Promise<void>`: `goto('quiz/<id>?quick=1')`, then wait for `question` to be visible.
   - `openQuickInApp(sectionId: string): Promise<void>`: client-side navigation in the loaded SPA (`history.pushState` to `<base>/quiz/<id>?quick=1` + `dispatchEvent(new PopStateEvent('popstate'))`), then wait until the URL has no `quick` param. A `page.goto` would reload and drop the in-memory run, which is what QF-3 must not do. Verified live.
   - Existing and reused: `goto`, `startRun`, `answerSeries`, `goNext`, `finishRun`, `skipQuestion`, `currentQuestionId`, `start`, `progress`, `counts` (`data-correct`, `data-wrong`, `data-skipped`), `results`, `question`.
2. New `src/helpers/quiz-run.ts` (app's sessionStorage key `qa-hub-quiz-run-v1:<sectionId>`, `$APP_DIR apps/web/src/lib/quiz-resume.ts`):
   - `interface SavedRun { ids: string[]; res: Record<string, 'y' | 'n' | 's'>; startedAt: number }`
   - `readSavedRun(page: Page, sectionId: string): Promise<SavedRun | null>`
   - `writeSavedRun(page: Page, sectionId: string, run: { ids: string[]; res: SavedRun['res']; ageMs: number }): Promise<void>`: `startedAt` = the browser's `Date.now() - ageMs`; the caller reloads.
3. New helper (same file) `onlyJunior(page: Page, sectionId: string, count: number): Promise<() => string[]>`: `page.route` on `**/api/sections/<id>/questions*`, `route.fetch()` the real response and return it with `level: 'junior'` on the LAST `count` questions and `level: 'senior'` on all others; the returned getter gives the relabelled junior ids. Nothing hard-coded. Verified live with an equivalent fetch patch.
4. `src/pages/dashboard-page.ts`: `readonly quickLinks: Locator` = `page.getByTestId('main').locator('a[href*="quick=1"]')`.

### KB-07

5. `src/pages/kb-page.ts`, new members:
   - `readonly switcher: Locator` = `kb-switch`
   - `readonly toggleAll: Locator` = `kb-toggle-all`
   - `readonly openArticles: Locator` = `chapter` `[data-testid=kb-article][data-state=open]`
   - `pick(articleId: string): Locator` = `kb-article-pick` with `data-key`
   - `nextIn(articleId: string): Locator` = `kb-article-next` inside `article(articleId)`
   - `collapseIn(articleId: string): Locator` = `kb-article-collapse` inside `article(articleId)`
   - `gotoChapter(topicId: string, chapterId: string, articleIndex?: number): Promise<void>`: `kb/<topic>/<chapter>` or `kb/<topic>/<chapter>/<index>` (0-based), waits for `chapter[data-key=<chapterId>]`.
6. `src/helpers/guest-storage.ts`: add `articlesRead: Record<string, number>` to `GuestState`.

### CRS-12

7. `src/api/client.ts`: add to `ImportPayload` the field `courses?: Partial<Record<CourseSlug, CourseRecord>>`, with `CourseRecord = { questions: Record<string, { lastResult: 0 | 1; skipped?: boolean }>; cards: Record<string, number>; articlesRead: Record<string, number> }` (shape of `$APP_DIR packages/shared/src/import.schema.ts`; timestamps are epoch ms and client-chosen).
8. `src/helpers/course.ts`: `courseRecord(chapters: CourseChapter[], at: number): CourseRecord`: every code+plain question `{ lastResult: 1, skipped: false }`, every card and every article stamped `at`.
   **Cheap finished course:** `api.importProgress(token, { source: 'guest', questions: {}, cards: {}, articlesRead: {}, attempts: {}, courses: { playwright: courseRecord(await playwrightCourse(api, catalog), at) } })`. One call, no answering. `courseRecord(course.slice(0, 2), at)` = chapters 1-2 done. "Newest" is decided by `at`, so no sleeps. Verified live.
9. `src/helpers/guest-storage.ts`: `seedGuestCourses(page: Page, courses: Partial<Record<CourseSlug, CourseRecord>>): Promise<void>`: on an already loaded app page, sets `.courses` inside the existing `qa-hub-guest-v1` JSON (open `/kb/...` or any page that has created the store first; if the key is absent, create it through a real guest action); the caller then opens `/dash`. Verified live on an existing store. The file's comment "never written by hand" needs this one exception.
10. `src/pages/dashboard-page.ts`, new members:
    - `readonly continueCard: Locator` = `dash-continue` (`data-key` slug, `data-value` chapter number)
    - `readonly continueGo: Locator` = `dash-continue-go`
    - `readonly continueBar: Locator` = `dash-continue-bar` (`data-value` percent)
    - `readonly topics: Locator` = `dash-topics`
    - `expectNoContinue(): Promise<void>`: waits for `dash-cta`, waits for `.wk-cc-wait` to have count 0, then asserts `continueCard` has count 0. **Note:** while the course loads the app renders a placeholder `div.wk-cc-wait` with no test id, so a bare `toHaveCount(0)` can pass before the card would appear. This is the one CSS class the plan needs; alternatively ask the app for a test id.

No new fixtures: `user`, `signIn`, `api`, `page`, `quiz`, `kb`, `dashboard` cover it. Spec files need the existing fixture for a catalog/token as the other course specs get them.

## Ambiguities (app vs requirement)

1. **APP DEFECT, KB-07, decision for the user.** An out-of-range deep link renders no article at all. Repro: open `/kb/playwright/pw-arch/9` (3 articles). Actual: all three `kb-article` are `closed` + `hidden`, no `kb-article-pick` is pressed, the reader sees title, switcher and end card with nothing between. Expected by test-ids ("one is open: the first, or the deep link's"): fallback to article 1. Cause: `$APP_DIR apps/web/src/views/KnowledgeBase.tsx:900` checks `+art >= 0` but not `+art < articles.length`. No scenario is included (it would be red today); once the fix or a `test.fail` is decided, add: open index = article count -> `openArticles` is exactly article 0.
2. **QS-001 "junior questions first": the fill-up branch is unreachable with today's content.** Every section has at least 11 junior questions (smallest: `tsfix`, 11 of 52), so a real run is always 10 junior. QF-2 relabels levels in the real response to prove the ordering and fill-up.
3. **QS-001 "the home has no quick start card".** The removed card has no test id to assert absent, and `?quick=1` is still used by `dash-cta-go` on the full home (and by the newcomer's CTA once a focus is set). The provable claim is: a newcomer without a focus gets no `?quick=1` link on the home (QF-4). The checklist note "the `today-more` link uses it" is outdated.
4. **QUIZ-047 id is used twice** in the checklist. Only the first row (reload) is planned here; the second (desktop run frame) is out of this block.
5. **QUIZ-22, not in the requirement text:** a run with 0 answered is not offered (QR-3), and a run with every question answered but not yet closed is offered and «Продовжити тест» goes straight to results (QR-4). Both are stated or implied by test-ids/code and confirmed live.
6. **QUIZ-22 "6 h" is measured from the run's start** (`startedAt`), not from the last answer.
7. **CRS-12 ranking** uses only article and card timestamps. Answers carry none, so a course with answers only ranks after any course with an article or card, however recent the answers are (`$APP_DIR apps/web/src/lib/continue-course.ts`). "Newest activity wins" holds only for articles and cards; CC-2 uses articles.
8. **DASH-038 "after the topics block"**: on a newcomer's home there is no `dash-topics`; the card still shows, below `dash-cta`. CC-4 asserts the order on the full home.

## Checklist id coverage

- QUIZ-047 (first row): QR-1 ... QR-7.
- KB-018: switcher part: KB-1 ... KB-5. Not planned from the same row: meta line text, «first paragraph above y≈400 at 390x844» (visual, phone, P3), order of the end card and its links (chapter basics, outside the KB-07 wording), `kb-article-answer` not drawn (cosmetic).
- DASH-038: CC-1 ... CC-6. The `continue_course` analytics event is not asserted (analytics is out of the block).
- DASH-048: only the place of `dash-continue`: CC-4. Not planned: `asked-card` / `dash-asked-fold-toggle` (needs a past interview, not a resume claim), `dash-add-date` behaviour beyond serving as the lower bound in CC-4.
- QS-001: QF-1 ... QF-4.

## API tests

None. All four requirements are about what the browser shows or keeps (sessionStorage, rendering, client-side course ranking); the block names no new server rejection.

## Ideas (beyond the requirements, the user decides)

- Saved run is per section: a run saved in section A is not offered in section B.
- A saved id that a content deploy removed is filtered out on resume.
- `/kb/<t>/<c>/<i>` mounts only the shown article's body (SEO rule in the code comment).
- Ask the app for a test id on the `wk-cc-wait` placeholder.

## Test Scenarios

### 1. QUIZ-22: reload in the middle of a test

**Seed:** `tests/seed.spec.ts`

#### 1.1. QR-1 Продовжити тест resumes at the first unanswered question @REQ-QUIZ-22

**File:** `tests/e2e/quiz-resume.spec.ts`

**Steps:**

1.   Guest: `quiz.goto('sql')`, `startRun('10')`, `answerSeries(api, [false, true])`, `goNext()`; remember `currentQuestionId()` as third. - expect: `progress` has data-value 3, data-total 10
2.   `page.reload()`. - expect: `resume` is visible with data-value 2 and data-total 10 - expect: `question` is hidden
3.   Click `resumeContinue`. - expect: `question` has data-key = third - expect: `progress` has data-value 3, data-total 10 - expect: `counts` has data-correct 1 and data-wrong 1 (earlier verdicts survived)
4.   -

    - expect: Mutant: `apps/web/src/views/Quiz.tsx` in `resume`: `i: all ? ids.length : n` -> `i: all ? ids.length : 0`.

#### 1.2. QR-2 Почати заново drops the saved run @REQ-QUIZ-22

**File:** `tests/e2e/quiz-resume.spec.ts`

**Steps:**

1.   Guest: `quiz.goto('sql')`, `startRun('10')`, `answerSeries(api, [true])`, `page.reload()`. - expect: `resume` is visible with data-value 1
2.   Click `resumeDiscard`. - expect: `resume` has count 0 - expect: `start` is visible
3.   `page.reload()`. - expect: `start` is visible and `resume` has count 0 - expect: `readSavedRun(page, 'sql')` is null
4.   -

    - expect: Mutant: `apps/web/src/views/Quiz.tsx` discard `onClick`: delete `clearSavedRun(section.id);` (the offer comes back after the reload).

#### 1.3. QR-3 a run with no answered question is not offered @REQ-QUIZ-22

**File:** `tests/e2e/quiz-resume.spec.ts`

**Steps:**

1.   Guest: `quiz.goto('sql')`, `startRun('10')`. - expect: `readSavedRun(page, 'sql')` has 10 ids and empty `res` (the run is stored, so the absence below is not vacuous)
2.   `page.reload()`. - expect: `start` is visible - expect: `resume` has count 0
3.   -

    - expect: Mutant: `apps/web/src/views/Quiz.tsx`: `saved && answeredCount(saved) > 0` -> `saved`.

#### 1.4. QR-4 a run answered to the end but not closed continues into the results @REQ-QUIZ-22

**File:** `tests/e2e/quiz-resume.spec.ts`

**Steps:**

1.   Guest: take two ids from `api.questions('sql')`; `quiz.goto('sql')`; `writeSavedRun(page, 'sql', { ids, res: { [id1]: 'y', [id2]: 'n' }, ageMs: 0 })`; `page.reload()`. - expect: `resume` is visible with data-value 2, data-total 2
2.   Click `resumeContinue`. - expect: `results` is visible and `question` has count 0 - expect: `readSavedRun(page, 'sql')` is null
3.   -

    - expect: Mutant: `apps/web/src/views/Quiz.tsx` in `resume`: `done: all` -> `done: false`.

#### 1.5. QR-5 a finished run is not offered @REQ-QUIZ-22

**File:** `tests/e2e/quiz-resume.spec.ts`

**Steps:**

1.   Guest: `quiz.goto('sql')`, `startRun('10')`, `answerSeries(api, Array(10).fill(true))`. - expect: `readSavedRun(page, 'sql')` is not null before the last «next»
2.   `goNext()` (to the results), then `page.reload()`. - expect: `start` is visible - expect: `resume` has count 0
3.   -

    - expect: Mutant: `apps/web/src/lib/quiz-resume.ts` in `persistRun`: drop `run.done ||`.

#### 1.6. QR-6 a run stopped with Завершити is not offered @REQ-QUIZ-22

**File:** `tests/e2e/quiz-resume.spec.ts`

**Steps:**

1.   Guest: `quiz.goto('sql')`, `startRun('10')`, `answerSeries(api, [true])`. - expect: `readSavedRun(page, 'sql')` is not null
2.   `finishRun()` (clicks `quiz-finish`). - expect: `results` is visible
3.   `page.reload()`. - expect: `start` is visible - expect: `resume` has count 0
4.   -

    - expect: Mutant: `apps/web/src/views/Quiz.tsx:1213` in `stop`: `done: true` -> `done: false`.

#### 1.7. QR-7 a run older than 6 h is not offered, a younger one is @REQ-QUIZ-22

**File:** `tests/e2e/quiz-resume.spec.ts`

**Steps:**

1.   Guest: `quiz.goto('sql')`; `writeSavedRun` with two real ids, `res: { [id1]: 'y' }`, `ageMs` = 6 h - 5 min; `page.reload()`. - expect: `resume` is visible with data-value 1, data-total 2 (control)
2.   `writeSavedRun` with the same ids and res, `ageMs` = 6 h + 1 min; `page.reload()`. - expect: `start` is visible - expect: `resume` has count 0
3.   -

    - expect: Mutant: `apps/web/src/lib/quiz-resume.ts` in `loadSavedRun`: drop `|| now - startedAt >= RESUME_WINDOW_MS`.

### 2. KB-07: article switcher of a chapter

**Seed:** `tests/seed.spec.ts`

#### 2.1. KB-1 kb-article-pick shows exactly the picked article @REQ-KB-07

**File:** `tests/e2e/kb-switcher.spec.ts`

**Steps:**

1.   Guest: from `api.catalog()` take the first chapter with `articleCount` >= 3; `kb.gotoChapter(topicId, id)`; `ids = await kb.articleIds()`. - expect: `openArticles` has count 1 and it is ids[0] - expect: `pick(ids[0])` has aria-pressed true
2.   Click `pick(ids[2])`. - expect: `openArticles` has count 1 and it is ids[2]; `article(ids[0])` is hidden - expect: `pick(ids[2])` has aria-pressed true and `pick(ids[0])` false
3.   -

    - expect: Mutant: `apps/web/src/views/KnowledgeBase.tsx:1009`: `showAll || i === current` -> `true`.

#### 2.2. KB-2 kb-article-next walks to the next article and is absent on the last @REQ-KB-07

**File:** `tests/e2e/kb-switcher.spec.ts`

**Steps:**

1.   Guest: open the first chapter with `articleCount` = 3; click `nextIn(ids[0])`. - expect: `openArticles` has count 1 and it is ids[1]
2.   Click `nextIn(ids[1])`. - expect: `openArticles` has count 1 and it is ids[2] - expect: `nextIn(ids[2])` has count 0
3.   -

    - expect: Mutant: `apps/web/src/views/KnowledgeBase.tsx:1081`: `i < lastArticle` -> `i <= lastArticle`.

#### 2.3. KB-3 Усі shows every article without counting them as read; Згорнути returns to one @REQ-KB-07

**File:** `tests/e2e/kb-switcher.spec.ts`

**Steps:**

1.   Guest: open the first chapter with `articleCount` = 3. - expect: keys of `readGuest(page).articlesRead` (polled) equal [ids[0]]
2.   Click `toggleAll`. - expect: `toggleAll` has aria-pressed true - expect: `openArticles` has count 3 - expect: keys of `articlesRead` still equal [ids[0]]
3.   Click `collapseIn(ids[2])`. - expect: `toggleAll` has aria-pressed false - expect: `openArticles` has count 1 and it is ids[2] - expect: keys of `articlesRead` become [ids[0], ids[2]] (showing one counts as reading, which also proves the previous check could fail)
4.   -

    - expect: Mutant: `apps/web/src/views/KnowledgeBase.tsx:1001`: `setShowAll(!showAll)` -> `{ setShowAll(!showAll); data.articles.forEach((a) => markRead(a.id)); }`.

#### 2.4. KB-4 a deep link opens its article, not the first @REQ-KB-07

**File:** `tests/e2e/kb-switcher.spec.ts`

**Steps:**

1.   Guest, fresh context: take a chapter with `articleCount` >= 3 and its ids from `api.chapter(id)`; `kb.gotoChapter(topicId, id, 1)`. - expect: `openArticles` has count 1 and it is ids[1] - expect: `pick(ids[1])` has aria-pressed true - expect: keys of `readGuest(page).articlesRead` (polled) equal [ids[1]]
2.   -

    - expect: Mutant: `apps/web/src/views/KnowledgeBase.tsx:900`: `? +art : 0` -> `? 0 : 0`.

#### 2.5. KB-5 a chapter with a single article has no switcher @REQ-KB-07

**File:** `tests/e2e/kb-switcher.spec.ts`

**Steps:**

1.   Guest: from `api.catalog()` take the first chapter with `articleCount` = 1; `kb.gotoChapter(topicId, id)`. - expect: `openArticles` has count 1 (the chapter has rendered) - expect: `switcher` has count 0
2.   -

    - expect: Mutant: `apps/web/src/views/KnowledgeBase.tsx:978`: `data.articles.length > 1` -> `data.articles.length > 0`.

### 3. CRS-12: Продовжити курс on the home

**Seed:** `tests/seed.spec.ts`

#### 3.1. CC-1 the card names course, chapter and percent and leads to the next step @REQ-CRS-12

**File:** `tests/e2e/course-continue.spec.ts`

**Steps:**

1.   Fresh `user`: `course = playwrightCourse(api, catalog)`; import `{ playwright: courseRecord(course.slice(0, 2), Date.now() - 60_000) }`; `signIn(user)`; `dashboard.goto()`. - expect: `continueCard` has data-key `playwright` and data-value 3 - expect: `continueBar` has data-value `String(Math.round(2 / course.length * 100))`
2.   Click `continueGo`. - expect: URL path is `/course/playwright/<chapterAt(course, 3).id>/article/1`
3.   -

    - expect: Mutant: `apps/web/src/lib/continue-course.ts` in `continueInfo`: `position: next.chapter.position` -> `position: 1`.

#### 3.2. CC-2 of several started courses the newest activity wins @REQ-CRS-12

**File:** `tests/e2e/course-continue.spec.ts`

**Steps:**

1.   Fresh `user`: import one read article in `playwright` (first article of chapter 1, stamp now - 120 s) and one in `api` (first article of chapter `catalog` id `api-cs` taken through `api.chapter`, stamp now - 60 s). `api` is second in the course list, so list order alone would pick playwright. `signIn(user)`; `dashboard.goto()`. - expect: `continueCard` has data-key `api`
2.   -

    - expect: Mutant: `apps/web/src/lib/continue-course.ts`: `b.at - a.at || a.order - b.order` -> `a.order - b.order`.

#### 3.3. CC-3 a finished course is skipped for the next started one @REQ-CRS-12

**File:** `tests/e2e/course-continue.spec.ts`

**Steps:**

1.   Fresh `user`: import `playwright: courseRecord(course, now - 1_000)` (finished AND the newest) and one read `api-cs` article stamped now - 120 s. `signIn(user)`; `dashboard.goto()`. - expect: `continueCard` has data-key `api` and data-value 1
2.   -

    - expect: Mutant: `apps/web/src/views/ContinueCourse.tsx:30`: `return rest.length ? <Pick key={rest[0]!.slug} defs={rest} /> : null` -> `return null`.

#### 3.4. CC-4 the card sits below the topics and the yellow block and above the add-date tile @REQ-CRS-12

**File:** `tests/e2e/course-continue.spec.ts`

**Steps:**

1.   Fresh `user`: import `playwright: courseRecord(course.slice(0, 1), now)`; make the account pass the start checklist with `api.checkAnswer(q, 0, token)` + `api.finishQuiz(token, q.sectionId, [q.id])` for one question `q` of the catalog; `signIn(user)`; `dashboard.goto()`. - expect: `topics`, `cta`, `continueCard`, `addDate` are all visible
2.   Read the four elements' bounding boxes (or `compareDocumentPosition`) once all are visible. - expect: DOM order is `dash-topics`, `dash-cta`, `dash-continue`, `dash-add-date`
3.   -

    - expect: Mutant: `apps/web/src/views/WeekHome.tsx`: move `<ContinueCourse />` after the `dash-add-date` block.

#### 3.5. CC-5 the card is absent for a finished course and without course activity @REQ-CRS-12

**File:** `tests/e2e/course-continue.spec.ts`

**Steps:**

1.   Fresh `user`: import a `playwright` record holding only one skipped question (`{ lastResult: 0, skipped: true }`, id from `course[0]`), no cards, no articles; `signIn(user)`; `dashboard.goto()`. - expect: `dashboard.expectNoContinue()` passes (a skip is not course activity)
2.   Import `playwright: courseRecord(course, now)` for the same user (the whole course done, nothing else started); `page.reload()`. - expect: `dashboard.expectNoContinue()` passes
3.   -

    - expect: Mutant: absence is guarded twice, so no single deletion shows it. Smallest red change: in `apps/web/src/views/ContinueCourse.tsx:30` replace `if (!info) return ...` with a fallback that renders the `dash-continue` section for `def.slug` when `info` is null, plus in `continue-course.ts` delete `if (!answered && !stamps.length) return [];` (for step 1). Note this when running mutants.

#### 3.6. CC-6 a guest is offered chapters 1-2 only @REQ-CRS-12

**File:** `tests/e2e/course-continue.spec.ts`

**Steps:**

1.   Guest: open a KB chapter so the guest store exists; `seedGuestCourses(page, { playwright: courseRecord(course.slice(0, 1), Date.now()) })`; `dashboard.goto()`. - expect: `continueCard` has data-key `playwright`, data-value 2; `continueGo` href is `/course/playwright/<chapterAt(course, 2).id>/article/1`
2.   `seedGuestCourses(page, { playwright: courseRecord(course.slice(0, 2), Date.now()) })`; `page.reload()`. - expect: `dashboard.expectNoContinue()` passes: chapter 3 is never offered to a guest, although the course is not finished
3.   -

    - expect: Mutant: `packages/shared/src/course.ts:235` in `chapterLocked`: `guest && c.position > COURSE_GUEST_CHAPTERS` -> `false`.

### 4. FB-09 (QS-001 only): quick run

**Seed:** `tests/seed.spec.ts`

#### 4.1. QF-1 ?quick=1 starts a 10-question junior run at once @REQ-FB-09

**File:** `tests/e2e/quiz-quick.spec.ts`

**Steps:**

1.   Guest: `quiz.gotoQuick('tsfix')`. - expect: `question` is visible and `start` has count 0 (no setup screen) - expect: `progress` has data-value 1, data-total 10 - expect: URL path is `/quiz/tsfix` with no `quick` param
2.   `readSavedRun(page, 'tsfix')`; map its ids to levels from `api.questions('tsfix')`. - expect: 10 ids, every level is `junior`
3.   -

    - expect: Mutant: `apps/web/src/views/Quiz.tsx:253`: `[...ids.filter((id) => junior.has(id)), ...ids.filter((id) => !junior.has(id))]` -> `[...ids]`.

#### 4.2. QF-2 with fewer than 10 junior questions they come first and other levels fill the run @REQ-FB-09

**File:** `tests/e2e/quiz-quick.spec.ts`

**Steps:**

1.   Guest: `juniors = await onlyJunior(page, 'tsfix', 3)`; `quiz.gotoQuick('tsfix')`. - expect: `progress` has data-total 10
2.   `readSavedRun(page, 'tsfix')`. - expect: `ids.slice(0, 3)` sorted equals `juniors()` sorted - expect: none of `ids.slice(3)` is in `juniors()`
3.   -

    - expect: Mutant: `apps/web/src/views/Quiz.tsx:253`: drop the second spread `...ids.filter((id) => !junior.has(id))` (the run has 3 questions).

#### 4.3. QF-3 ?quick=1 does not replace a run already going in the section @REQ-FB-09

**File:** `tests/e2e/quiz-quick.spec.ts`

**Steps:**

1.   Guest: `quiz.gotoQuick('tsfix')`, `answerSeries(api, [true])`, `goNext()`; remember `readSavedRun(page, 'tsfix').ids` and `currentQuestionId()`. - expect: `progress` has data-value 2
2.   `quiz.openQuickInApp('tsfix')` (client-side, no reload). - expect: `question` has the remembered data-key, `progress` has data-value 2 - expect: `readSavedRun(page, 'tsfix').ids` equals the remembered ids
3.   -

    - expect: Mutant: `apps/web/src/views/Quiz.tsx:249`: delete `if (session.run && !session.run.done) return;`.

#### 4.4. QF-4 a newcomer's home has no quick start entry @REQ-FB-09

**File:** `tests/e2e/quiz-quick.spec.ts`

**Steps:**

1.   Guest, default seed, no progress and no focus: `dashboard.goto()`. - expect: `dashboard.start` and `dashboard.cta` are visible (the home has rendered) - expect: `dashboard.ctaGo` has href `/quiz?pick=1` - expect: `dashboard.quickLinks` has count 0
2.   -

    - expect: Mutant: `apps/web/src/views/WeekHome.tsx:130`: fallback `'/quiz?pick=1'` -> `'/quiz/sql?quick=1'`.
