# Phase 3 – Courses: summary, API course, phone layout (CRS-07, CRS-10, CRS-11, CRS-09)

## Application Overview

The rest of the Courses block. Walked live on http://localhost:4273 (uk UI) with tests/seed.spec.ts: desktop (guest, throwaway accounts, all deleted) and phone (390x800, guest).

## Prerequisites (main session writes these before the generator)

`src/helpers/course.ts`

1. `export const API_COURSE_CHAPTERS: readonly string[]`: the 13 ids of $APP_DIR packages/shared/src/course.ts `COURSES.api.chapterIds`, in that order. It is the requirement's oracle, like `GUEST_CHAPTERS`. The API lists 19 `api` chapters in a different order, so do not derive it.
2. `export const ARTICLE_XP = 2; export const FIRST_CORRECT_XP = { junior: 5, middle: 10, senior: 15 }` ($APP_DIR packages/shared/src/engine/xp.ts).
3. `withMistakes(record: CourseRecord, questionIds: string[]): CourseRecord`: the same record with `lastResult: 0` on these ids.
4. `longestCodeArticle(api: ApiClient, chapters: CourseChapter[]): Promise<{ chapterId: string; n: number; total: number }>`: over `api.chapter(id).articles[].html`, the article with the longest line inside a `<pre>`; `n` is 1-based, `total` is the chapter's article count. It throws if the longest line is under 60 characters. Today: pw-bcp article 2, 81 characters.

`src/pages/course-done-page.ts`, `CourseDonePage`, fixture `courseDone`

- `root` = `course-done`
- `score` = `course-done-score` (`data-value`, `data-total`)
- `xp` = `course-done-xp` (`data-value`)
- `stat(key: 'chapters' | 'articles' | 'cards')` = `course-done-stat[data-key]`
- `rows` = `course-done-chapter`; `row(chapterId)` by `data-key`; `rowIds(): Promise<string[]>`
- `more` = `course-done-more`; `recall` = `course-done-recall`
- `segments` = `root.getByRole('img').locator('span')` (no test id; class `bad` or `ok`)
- `goto(slug: CourseSlug = 'playwright')`

`src/pages/course-step-page.ts`

- `outlineToggle` = `course-outline-toggle`, `outlineSheet` = `course-outline-sheet`, `outlineClose` = `course-outline-close`
- `sheetItem(key: StepKey)` = `outlineSheet` → `course-outline-item[data-key]`
- `progressLine` = `course-progress-line` (`data-value`, `data-total`)
- `ctxBack` = `course-ctx-back`
- `articleCode` = `article.locator('.course-code pre')`
- `gotoArticle(chapterId, n, slug: CourseSlug = 'playwright')`

`src/pages/course-page.ts`

- `title` = `root.getByRole('heading', { level: 1 })`

Already there and used: `importCourses`, `courseRecord`, `answerInCourse`, `chapterOf`, `chapterAt`, `seedGuestCourses`, `coursePage`, `courses` (catalog), `course`, `user`, `signIn`, `importBanner.move`, `shell.tabbar`, `quiz.options` / `quiz.next`.

Arrange note: a browser that was a guest needs `signIn(user)` before the next `goto`. The app must have saved its guest store before `seedGuestCourses`, so open a course page first.

## Corrections by the main session

These win over the rest of the plan. The prerequisites are written; names that differ from the list above:

- `src/helpers/course.ts`: `API_COURSE_CHAPTERS`, `ARTICLE_XP`, `FIRST_CORRECT_XP`, `SUMMARY_ROWS` (6),
  `withMistakes(record, ids)`, `longestCodeArticle(api, chapters)` → `{ chapter, n, length }`.
- `courseDone` (`src/pages/course-done-page.ts`): `root`, `score`, `xp`, `stats`, `stat(key)`, `segments`,
  `badSegments()` (one boolean per chapter in course order), `rows`, `row(id)`, `rowIds()`, `more`, `recall`,
  `goto(slug)`.
- `courseStep`: `outlineToggle`, `outlineSheet`, `outlineClose`, `sheetItem(key)`, `progressLine`, `ctxBack`,
  `articleCode`, `scrollWidestCode(blocks)` → `{ overflow, moved }`, `gotoArticle(chapterId, n, slug)`.
- `coursePage.title`; `shell.expectAboveTabbar(control)` (whole on the screen, above the tab bar, ≥ 44 px: use it
  for every panel of 3.3 and 1.5, no boundingBox in a spec) and `shell.sidewaysScroll()` (0 = no page scroll).

Scenarios:

1. The course has 12 chapters today, so no fixed place above the first four: in 1.3 the failed chapters are the
   last one and the last but two (`course.at(-1)!`, `course.at(-3)!`, a Тест question each) and the first chapter
   from place 4 on with a code question that is neither (its Практика question only). The row clicked in step 4 is
   `course.at(-2)!`, which is hidden before the toggle: assert that too. Build the expected order from `course`.
2. 1.2: assert before Enter that `courseDone.recall` is visible. The percent goes in the same step as the score
   (`toContainText`), the chip and the tiles as the plan says. The arrange answers one Тест question right in the course
   (`answerInCourse`) before the import: the account's item wins.
3. New 1.5 «on a phone: the score is N/M, no tiles, the panel stands above the tab bar» @REQ-CRS-07, in
   course-done.spec.ts, in a describe with `test.use({ device: 'phone', viewport: { width: 390, height: 844 } })`:
   account with `importCourses` of the whole course with one mistake; `score` contains `${correct}/${total}`, `stats`
   have count 0, `shell.expectAboveTabbar(courseDone.recall)`, `shell.sidewaysScroll()` is 0.
4. 2.1: the order is `API_COURSE_CHAPTERS` filtered to the catalog's chapters; assert also that a chapter of the
   topic `api` outside the list exists in the catalog and has no row (CRS-025 «only the listed ones»).
5. 2.3 step 2: three addresses, each from a fresh `goto`, in a loop over a list; the address is checked with
   `toHaveURL('course/api')` after `title` is visible.
6. 2.4 and 4.1: leaving a page right after the article appears can cancel the write. In 2.4 poll
   `api.progress(user.token)` for the article in `courses.api.articlesRead` before going back; in 4.1 poll
   `readGuest(page)` for the same before `coursePage.goto('api')`.
7. CRS-11 (course-phone.spec.ts): not the project "phone" and no `@responsive`, but a describe with
   `test.use({ device: 'phone', viewport: { width: 360, height: 740 } })` (the sizes CRS-014 and CRS-019 name), as
   tests/e2e/kb-phone.spec.ts does. The result step of 3.3 is a test of its own at 390 x 844 (CRS-024).
8. 3.2 uses `longestCodeArticle(api, course.slice(0, GUEST_CHAPTERS))`; `scrollWidestCode(courseStep.articleCode)`
   gives `overflow > 0` and `moved` = `overflow`; then `shell.sidewaysScroll()` is 0.
9. New 3.4 «Практика: the code scrolls inside its block, the page does not» @REQ-CRS-11 (CRS-019; the plan left it
   out): open /practice of the first guest chapter with code, `scrollWidestCode(courseStep.code)` as in 3.2,
   `sidewaysScroll()` 0.
10. 3.3 step 1 checks `courseStep.next` of article 1 only.
11. `course_done` (analytics, once per browser) has no scenario: nothing is sent under WebDriver (NFR-06), and the key
    in localStorage alone would not prove the event.
12. After the review: 2.2 also asserts the hrefs that carry `def.base` — `course-panel-cta` of the guest's
    course page, every `course-outline-item` and `course-back` of article 2. New 2.5 «Тест and Картки of the API
    course record to it and leave to its own steps» @REQ-CRS-10: the record of 2.4 held for articles only, but
    `CourseStep` passes `def.slug` also to `store.answer` and `store.rate`. The user answers all Тест
    questions of api-cs but the last and rates all cards but the last through the API (course `api`), so the
    steps open at the last one (catalog order, as `buildCourse`); the UI answer and rating each land in
    `progress.courses.api`; `course-finish` → `/course/api/api-cs/result`; leaving the Тест opens
    `/course/api/api-cs/cards`, the last rating `…/result`; there `course-next` → article 1 and
    `course-summary-link` → `/course/api/done`. Mutants CRS-10-10…19.
13. 1.2 also asserts the href of `course-done-recall` (Enter has its own `navigate`), mutant CRS-07-13. 1.3:
    `codeChapter` also needs a Тест (`plain`), else its row score would come from Практика.

## Where the app differs from the requirement, and ambiguities

- **A1, XP chip.** An account whose finished course came only from an import has `totalXp` 0, but `course-done-xp` shows +108 (54 articles × 2). The chip counts every article read in the course, not XP actually earned (app comment: a known shortcut for KB-first reads). test-ids says "XP the chapters have earned", and CRS-027 says an import earns no XP of its own. Question for the app owner.
- **A2, "chip absent at 0".** Unreachable on the summary: a finished course has every article read, so the chip is at least 2 × articles. No scenario.
- **A3, unknown paths.** `/course/api/zzz`, `/course/api/api-cs/zzz`, `/course/api/api-cs/article/99` and `/done` redirect to `/course/api`. A chapter id of another course (`/course/api/pw-bcp/article/1`) shows `not-found`, not a redirect. This matches the newer phase-2 note, not the wording "unknown paths redirect".
- **A4, chapter score.** A row's score is the Тест only, but "has mistakes" counts Практика too. A chapter can read 10/10 and still be listed first with «1 помилка». Scenario 1.3 uses this.
- **A5, import banner.** The banner counts global records only (`payloadSize` ignores `courses`). A guest whose only remaining records are course ones (for example after a quiz section reset) gets no offer. Seen with an artificially seeded store; the real path (read a course article as a guest) works. Edge, not asserted.
- **A6, CRS-029 parts not covered.** Dark/light at 390/1024/1440 is visual, with no visual baseline in this block. The `course_done` analytics event once per browser is outside CRS-07's sentence; see Ideas.
- **A7, CRS-014/019/024 parts not covered.** The 360 px width (project phone is 390), the desktop Практика rail and split, the 640 px desktop result column, and dark/light. CRS-11 is the phone layout only.
- **A8, API course.** The catalog has 19 `api` chapters and the course shows the 13 listed ones. "Missing from the content are skipped" cannot be provoked (all 13 exist).

## Checklist ids

CRS-029 → 1.1–1.4 (A2, A6). CRS-025 → 2.1–2.4 (A3, A8). CRS-006, the part CRS-025 names → 2.4. CRS-014 → 3.1, 3.2, 3.3 (A7). CRS-019 → 3.3 (code scroll in Практика: not repeated, same `.course-code` rule as 3.2; desktop rail: A7). CRS-024 → 3.3 (desktop column: A7). CRS-027 → 4.1 (UI part only; the API test is the main session's).

## Ideas (not planned)

- `course-done-catalog` → `/course`.
- `course_done` once per course per browser (`qa-hub-course-summary-events`).
- English summary and `/en/course/api`.

## Test Scenarios

### 1. 1. CRS-07: course summary /course/<slug>/done

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 a guest or an unfinished course is sent to the course page @REQ-CRS-07

**File:** `tests/e2e/course-done.spec.ts`

**Steps:**

1. Guest: open /course/playwright, then seedGuestCourses with courseRecord(all chapters of `course`) so that every question, card and article is recorded, and open /course/playwright/done. - expect: coursePage.root is visible and the URL is /course/playwright - expect: course-done has count 0 - expect: Mutant: apps/web/src/views/CourseDone.tsx, `courseSummary(course, progress, guest)` → `courseSummary(course, progress, false)`
2. importCourses for `user` with courseRecord(all chapters) minus one card id of the last chapter; signIn(user); open /course/playwright/done. - expect: coursePage.root is visible and the URL is /course/playwright - expect: course-progress data-value is total chapters − 1 (proves the account is signed in and only unfinished) - expect: course-done has count 0 - expect: Mutant for this branch: same file, remove the `if (!…finished) return <Navigate>` line

#### 1.2. 1.2 a finished course shows the score, the XP chip and the tiles, and Enter opens /recall @REQ-CRS-07

**File:** `tests/e2e/course-done.spec.ts`

**Steps:**

1. Arrange `user`: answerInCourse for one Тест question q of chapter 1 (earns real XP), then importCourses with withMistakes(courseRecord(all chapters), [one other Тест question]). signIn(user), desktop, open /course/playwright/done. - expect: courseDone.root is visible
2. Read the score. total = sum over chapters of (plain.length or, if 0, code.length); correct = total − 1. - expect: course-done-score data-value = correct and data-total = total - expect: it contains the text `${Math.round(correct / total * 100)}%`
3. Read the XP chip. - expect: course-done-xp data-value = ARTICLE_XP × number of articles + FIRST_CORRECT_XP[level of q from the catalog] - expect: Mutant: apps/web/src/lib/course.ts chapterXp, drop `xp += XP_RULES.articleFirstRead`
4. Read the three desktop tiles. - expect: chapters: data-value = data-total = number of chapters - expect: articles: data-value = data-total = number of articles - expect: cards: data-value = data-total = number of cards
5. Assert course-done-recall is visible, then press Enter with nothing focused. - expect: URL is /recall - expect: Mutant: CourseDone.tsx useKeydown, `void navigate('/recall')` removed

#### 1.3. 1.3 chapters with mistakes come first, six rows, the rest behind «Ще N», a row opens the result @REQ-CRS-07

**File:** `tests/e2e/course-done.spec.ts`

**Steps:**

1. Arrange `user` with mistakes in three chapters: position 9 (a Тест question), position 11 (a Тест question), and the first chapter at position ≥ 4 other than 9 and 11 that has code (a Практика question only). signIn, open /course/playwright/done. - expect: rowIds() equals the three failed chapters by position, then the first three clean chapters by position (6 rows) - expect: the three failed rows have data-state=fail, the others ok - expect: the Практика-only row has data-value = data-total (A4)
2. Read the segments and the toggle. - expect: segments count = number of chapters; class `bad` exactly at the positions of the three failed chapters - expect: course-done-more data-value = chapters − 6
3. Click course-done-more. - expect: rowIds() = the failed ids, then all clean ids by position - expect: course-done-more has count 0 - expect: Mutant: lib/course.ts courseDoneSummary, `rows: [...failed, ...clean]` → `rows`
4. Click the row of the last clean chapter (was hidden). - expect: URL is /course/playwright/<thatId>/result - expect: course-result data-key = thatId - expect: Mutant: CourseDone.tsx row, `to={`${base}/${r.id}/result`}` → `to={base}`

#### 1.4. 1.4 more than six chapters with mistakes are all shown @REQ-CRS-07

**File:** `tests/e2e/course-done.spec.ts`

**Steps:**

1. Arrange `user` with one wrong Тест or Практика answer in each of the chapters at positions 2–8 (seven). signIn, open /course/playwright/done. - expect: rowIds() equals those seven ids by position - expect: all seven have data-state=fail - expect: course-done-more data-value = chapters − 7 - expect: Mutant: lib/course.ts, `visible: Math.max(failed.length, Math.min(DONE_MIN_ROWS, rows.length))` → `Math.min(DONE_MIN_ROWS, rows.length)`

### 2. 2. CRS-10: the API course

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2.1 a guest sees h1, the listed chapter order, two open chapters and the sign-in box @REQ-CRS-10

**File:** `tests/e2e/course-api.spec.ts`

**Steps:**

1. Guest: coursePage.goto('api'). - expect: title has the text «API Testing» - expect: course-guest-box, course-guest-login and course-guest-register are visible
2. Read chapterIds(). - expect: equals API_COURSE_CHAPTERS filtered to ids present in the catalog (api-cs first) - expect: Mutant: packages/shared/src/course.ts, `chapterIds: [...]` of api → `null`
3. Read data-state of every row. - expect: row 1 current, row 2 todo, every later row locked - expect: locked rows have no course-chapter-toggle - expect: Mutant: same file, `COURSE_GUEST_CHAPTERS = 2` → `3`
4. Open /course/api/<third chapter>/article/1. - expect: URL stays; course-step-view contains course-guest-box - expect: course-article has count 0

#### 2.2. 2.2 steps live under /course/api/<chapter>/… @REQ-CRS-10

**File:** `tests/e2e/course-api.spec.ts`

**Steps:**

1. Guest: coursePage.goto('api'); assert the chip course-step[data-key=article-<api-cs article 2 id>] is visible and click it. - expect: URL is /course/api/api-cs/article/2 - expect: course-article data-key = that article id
2. Assert course-next is visible and click it. - expect: URL is /course/api/api-cs/article/3 - expect: Mutant: apps/web/src/views/CourseStep.tsx ArticleStep, `stepHref(chapter.id, next, def.base)` → `stepHref(chapter.id, next)`
3. Click course-ctx-back. - expect: URL is /course/api

#### 2.3. 2.3 an unknown path and /done go to /course/api @REQ-CRS-10

**File:** `tests/e2e/course-api.spec.ts`

**Steps:**

1. Guest: open /course/api/done. - expect: title has the text «API Testing» and URL is /course/api - expect: Mutant: CourseDone.tsx, `<Navigate to={def.base}>` → `to="/course/playwright"`
2. Open /course/api/no-such-page, then /course/api/api-cs/no-such-step, then /course/api/api-cs/article/99. - expect: each time the URL becomes /course/api and title has the text «API Testing» - expect: Mutant: CourseStep.tsx article route, `if (!step) return <Navigate to={def.base}>` → `to="/course/playwright"`

#### 2.4. 2.4 the API course keeps its own record, apart from KB / quiz and the Playwright course @REQ-CRS-10

**File:** `tests/e2e/course-api.spec.ts`

**Steps:**

1. Arrange `user` without a course: api.readArticle(token, <api-cs article 1 id>) and a correct api.checkAnswer of one api-cs question (no `course`). signIn, coursePage.goto('api'). - expect: course-step of article 1 has data-state=current - expect: course-progress data-value = 0 and course-panel-cta data-state=start - expect: Mutant: course-parts.tsx useCourseData, build the course record from the global progress (articlesRead / questions) instead of `useProgress().courses[def.slug]`
2. Click that article chip, wait for course-article to be visible, then go back to /course/api. - expect: article 1 chip data-state=done and course-panel-cta data-state=continue - expect: Mutant: CourseStep.tsx, `store.readArticle(articleId, chapter.id, def.topicId, def.slug)` → `…, 'playwright'`
3. Open /course (catalog). - expect: card playwright: course-cta data-state=start and course-progress data-value=0 - expect: card api: course-cta data-state=continue

### 3. 3. CRS-11: phone layout (project phone)

**Seed:** `tests/seed.spec.ts`

#### 3.1. 3.1 the outline sheet opens, an item closes it, ✕ closes it @REQ-CRS-11

**File:** `tests/e2e/course-phone.spec.ts`

**Steps:**

1. Guest, phone only: open article 1 of the 'full' chapter; assert course-outline-toggle is visible and click it. - expect: course-outline-sheet is visible - expect: its course-outline-item data-keys are the chapter's articles in order, then practice, test, cards
2. Click the sheet item of article 2. - expect: course-outline-sheet is hidden - expect: URL ends /article/2 - expect: Mutant: CourseStep.tsx OutlineSheet, `if (… closest('a')) onClose();` removed
3. Click the toggle again, then course-outline-close. - expect: the sheet was visible, then is hidden - expect: URL still ends /article/2 - expect: Mutant: the ✕ button `onClick={onClose}` removed

#### 3.2. 3.2 progress line, and a long code line scrolls inside its block without page scroll @REQ-CRS-11

**File:** `tests/e2e/course-phone.spec.ts`

**Steps:**

1. Guest, phone only: pick longestCodeArticle(api, chapters 1–2) and open it. - expect: course-progress-line data-value = n and data-total = the chapter's article count - expect: Mutant: CourseStep.tsx ProgressLine, `step.kind === 'article' ? articles : all` → `all`
2. Take the .course-code pre with the largest scrollWidth, set scrollLeft = 100 and read it back. - expect: scrollWidth > clientWidth - expect: scrollLeft > 0 (the block itself scrolls) - expect: Mutant: styles/app-course-steps.css `.course-code pre { overflow-x: auto }` removed
3. Read document.documentElement.scrollWidth and clientWidth. - expect: scrollWidth ≤ clientWidth

#### 3.3. 3.3 the bottom panels of the article, Практика and the result stand above the tab bar, ≥ 44 px @REQ-CRS-11

**File:** `tests/e2e/course-phone.spec.ts`

**Steps:**

1. Guest, phone only: open article 1 of the 'full' chapter. For each panel button below: assert it and shell.tabbar are visible, then compare boundingBox(). - expect: course-next: bottom ≤ tabbar top, height ≥ 44, and it is in the viewport without scrolling - expect: Mutant: app-course-steps.css phone `.course-foot { bottom: calc(var(--h-tab) + …) }` → `bottom: 0`
2. Open …/practice of the same chapter (before answering). - expect: course-reread: in viewport, bottom ≤ tabbar top, height ≥ 44
3. Click the first quiz-option. - expect: quiz-next is visible, in viewport, bottom ≤ tabbar top, height ≥ 44 - expect: Mutant: styles/app-common.css `.qactions { bottom: calc(var(--h-tab) + …) }` → `bottom: 0` (confirm with the mutant run that the answered card is taller than the screen)
4. Open …/result of the same chapter (unfinished, so the bar is there). - expect: course-next: in viewport, bottom ≤ tabbar top, height ≥ 44

### 4. 4. CRS-09: guest course progress on the course page after sign-in

**Seed:** `tests/seed.spec.ts`

#### 4.1. 4.1 a guest's course article appears in the account after «Перенести» @REQ-CRS-09

**File:** `tests/e2e/course-import.spec.ts`

**Steps:**

1. Guest: open /course/api/api-cs/article/1, wait for course-article, then coursePage.goto('api'). - expect: article 1 chip data-state=done
2. signIn(user) and coursePage.goto('api') again. - expect: import-move is visible - expect: article 1 chip data-state=current (the account does not have it yet)
3. Click import-move. - expect: import-done is visible - expect: article 1 chip data-state=done - expect: api.progress(user.token).courses.api.articlesRead has the article id - expect: Mutant: packages/shared/src/import.ts fromGuest, the `courses: g.courses` spread removed
