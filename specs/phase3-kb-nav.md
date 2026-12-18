# Phase 3 — kb-nav: finding the way in the knowledge base, and its search (KB-02, 03, 05, 06)

## Application Overview

Knowledge base `/kb/<topic>/<chapter>` (uk) and `/en/kb/…`. Above 900 px it has a sidebar. At 900 px and below it has a strip (`kb-back`, `kb-chapter-select`, `kb-search-open`) and the sheet `kb-picker-sheet`.

## Corrections by the main session

These win over the rest of the plan.

- The prerequisites exist; read them first: the members of `KbPage` (src/pages/kb-page.ts), `chaptersOf`,
  `questionsOf`, `cardsOf` (src/helpers/kb.ts), `api.search(q, limit?, lang?)`, `answerAs` (src/helpers/hardest.ts).
  There is no `kb.keys`: read the ids with `attrs(list, 'data-key')` (src/helpers/locators.ts) inside
  `expect.poll(() => …)`. `pickerTopic` and `pickerChapter` are inside the sheet.
- The API tests are written (tests/api/content.spec.ts): do not generate them.
- Files: 1.1 to 1.5 → `tests/e2e/kb-nav.spec.ts`; 2.1 to 2.4 → `tests/e2e/kb-chapter.spec.ts`; 1.6 to 1.11 →
  `tests/e2e/kb-phone.spec.ts`; 3.1 to 3.3 and 4.1 → `tests/e2e/kb-search.spec.ts`.
- Titles say the claim in English, without the scenario number and the tag; tags go into
  `tag: ['@REQ-KB-02', '@prod-safe']`. 2.1 uses `user`: no `@prod-safe`.
- Phone: `test.use({ viewport: { width: 390, height: 844 }, device: 'phone' })` on the describe.
- Topics: `sql` is the chapter's topic, `api` the other one; chapters only by position in `chaptersOf`. 1.1 first
  asserts that `sql` is among the first six topics of the catalog; "the last topic" is `catalog.topics.at(-1)!`.
- 1.4 step 1: assert also that the last topic is not among the first six (`catalog.topics.length` above 7).
- 1.6 step 1: "2" is also inside "12": `toHaveText(new RegExp(`\\b2\\D+${count}\\b`))`. Step 3 is two claims
  (the field closes, back leads home): after the second tap assert `kb.search` count 0.
- 1.8: the heights through `boundingBox()` after the row is visible, `MIN_KEY = 44` as in sql-phone.spec.ts.
- 1.9 step 1: `kb.chapterSelect.press('Enter')`, the same in step 4.
- 2.1: no reload between the answers and the visit; `data-value` 1 and `data-total` in the same test.
- 2.2: assert in the setup that `questionsOf` the chapter has one section id.
- 2.3 picks both chapters by `questionsOf` / `cardsOf`; two claims, two tests.
- 3.3: a chapter of `sql` whose title has two or more words and a Cyrillic letter; assert before the query
  that the reversed upper-case text differs from the title.
- COVERAGE.md said "tablet 800 px": corrected, our tablet is 1024 px and has the sidebar.

## Layout and tags

- Desktop scenarios run in project `desktop`. They are NOT tagged `@responsive`: the `tablet` project is 1024 px (sidebar layout), so it would only repeat desktop.
- Phone scenarios go in `tests/e2e/kb-phone.spec.ts` with `test.use({ device: 'phone', viewport: { width: 390, height: 800 } })` (existing pattern, e.g. sql-phone.spec.ts). No `@responsive`.
- `@prod-safe` on guest and read-only scenarios. Not on the one with a `user`.
- The bare words "sq-1", "sql" below describe what was walked. Tests take ids from `api.catalog()`, by the rule named in each scenario.
- Never click a locator without `await expect(locator).toBeVisible()` first: a click on a hidden element waits for the full timeout.

## Prerequisites (the main session writes these before the generator)

`src/pages/kb-page.ts`, members (test ids from test-ids.md):

- `sidebar` = `kb-sidebar`
- `topics` = `kb-topic`; `topic(id)` = `kb-topic[data-key=id]`; `topicSummary(id)` = its `kb-topic-summary`
- `chapterLinks(topicId)` = `kb-chapter-link` inside `topic(topicId)`; `chapterLink(id)` = `kb-chapter-link[data-key=id]`
- `topicsMore` = `kb-topics-more`
- `back` = `kb-back`; `chapterSelect` = `kb-chapter-select`; `searchOpen` = `kb-search-open`; `searchBack` = `kb-search-back`; `searchClear` = `kb-search-clear`; `searchAll` = `kb-search-all`
- `picker` = `kb-picker-sheet`; `pickerClose` = `kb-picker-close`; `pickerSearch` = `kb-picker-search`; `pickerEmpty` = `kb-picker-empty`
- `pickerTopics` = `kb-picker-topic`; `pickerTopic(id)`; `pickerChapters` = `kb-picker-chapter`; `pickerChapter(id)`
- `chapterTitle` = `kb-chapter-title`; `articleCount` = `kb-article-count`; `testsStat` = `kb-chapter-tests-stat`
- `endCard` = `kb-end-card`; `quizLink` = `kb-chapter-quiz`; `quizMetaLink` = `kb-chapter-quiz-link`; `recallLink` = `kb-chapter-recall`
- `prevChapter` = `kb-prev`; `nextChapter` = `kb-next`
- `searchCount` = `search-count`; `sectionHit(id)` = `search-section-hit[data-key=id]`; `sectionHits` = `search-section-hit`; `searchHit(articleId)` = `search-hit[data-key=articleId]`
- `gotoChapter(topicId, chapterId, articleIndex?, lang: Lang = 'uk')`: the `en/` path prefix for `en`
- `keys(list: Locator): Promise<string[]>`: the `data-key` of every element, in order
- `src/api/client.ts`: `search(q: string, limit?: number, lang: Lang = 'uk')` (adds `&lang=en`)
- A helper in the spec or in `src/helpers` that picks chapters from the `catalog` fixture: by topic (`catalog.chapters.filter(c => c.topicId === id)`), with or without `questions` and `recallCards`.
- Fixtures already there: `api`, `catalog`, `kb`, `user`, `authedPage`; helper `answerAs` (src/helpers/hardest.ts).

## Ambiguities (app vs requirement or brief)

1. The brief and COVERAGE.md say "tablet 800 px gets the sheet". The `tablet` project is **1024 px** (`src/config/run-factory.ts`), so tablet shows the sidebar. The ≤900 px boundary is proved by setting the viewport in scenario 1.5. The COVERAGE.md rows (KB-02, the breakpoint note) need correcting.
2. KB-05 "at most 40": this is only the default limit, used by the UI. `GET /kb/search?limit=50` returns 50; `limit=51` is 400.
3. A chapter whose questions span two sections (e.g. `pw-loc`: 20 in `playwright`, 3 in `pwfix`): the end card and tests stat count all 23, but the link opens `/quiz/<section of the first question>?ch=…`, so only 20 are reachable. Possible app defect, user decides. Scenario 2.2 takes a single-section chapter.
4. Seen, not investigated (quiz block): `/quiz/playwright?ch=pw-loc` says «Локатори», but its presets show «Усі 178».
5. KB-05 "title matches rank first": the server adds +10 per word in the title and +5 when the whole query is in the chapter title. It is a score, not a strict order for multi-word queries, so the test uses one word.
6. KB-015 "thin themed scrollbar": not tested (styling only, needs a visual check).
7. Not walked live: the 900/901 px widths (no resize tool; taken from the CSS `max-width: 900px` and `useMediaQuery`), and the answered state of the tests stat (scenario 2.1; taken from `KnowledgeBase.tsx`).

## Checklist ids

KB-002: 1.1, 1.2. KB-003: 2.1, 2.2, 2.3. KB-008: 2.4. KB-010: 3.3 (category hits), API 1–3. KB-011: 3.1. KB-013: 3.2, API 4. KB-014: 1.6, 1.7. KB-015: 1.8, 1.9 (scrollbar: Ambiguity 6). KB-017: 1.3, 1.4, 1.10, 1.11. KB-012 is not in the brief (see Ideas).

## API tests (`tests/api/content.spec.ts`, describe 'knowledge base search', `@prod-safe`)

1. `@REQ-KB-05` all words: `search('join')` is not empty; `search('join zzqqxx')` is `[]`. Mutant: apps/api/src/routes/kb.ts `words.every(` → `words.some(`.
2. `@REQ-KB-05` title matches first: take `search('join', 50)`; both groups (title contains "join" / does not) are non-empty; no title match comes after a non-match. Mutant: kb.ts `.length * 10` → `.length * 0`.
3. `@REQ-KB-05` Cyrillic case: ids of `search('ПЕРВИННИЙ КЛЮЧ')` equal ids of `search('первинний ключ')`, and are not empty. Mutant: apps/api/src/lib/text.ts `normalizeSearch` without `.toLowerCase()`.
4. `@REQ-KB-05` cap: `search('the')` without a limit returns exactly 40, while `search('the', 50)` returns more than 40. Mutant: `searchQuerySchema` default limit 40 → 50.
5. `@REQ-KB-06` English index: every title of `search('primary key', undefined, 'en')` has no Cyrillic letters for its first hit, and that hit's `articleId` with the same title is what an English reader opens; `search('первинний ключ', undefined, 'en')` does not contain it. Assert: non-empty, first title has no `[а-яіїєґ]`. Mutant: kb.ts `searchIndex(lang)` → `searchIndex('uk')`.

## Ideas (beyond the requirements)

- KB-012: a topic found by name shows as `search-section-hit` (`data-type=topic`) and opens its first chapter.
- Search works from the `/kb` home too.
- The picker filter also matches the chapter subtitle.
- After a sheet pick, check where the focus lands.

## Test Scenarios

### 1. KB-02: sidebar, phone strip and picker sheet

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 @REQ-KB-02 the sidebar lists topics and the current topic's chapters

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Take `catalog`; open a chapter of `sql` with `kb.gotoChapter` - expect: `kb.sidebar` is visible; `kb.keys(kb.topics)` equals the first 6 catalog topic ids (sql is among them) - expect: `kb.keys(kb.chapterLinks('sql'))` equals the catalog chapter ids of sql, in catalog order - expect: Mutant: KnowledgeBase.tsx sidebar `(idx.chaptersByTopic.get(tp.id) ?? [])` → `(…).slice(1)`

#### 1.2. 1.2 @REQ-KB-02 a chapter link opens the chapter, marks it current and changes the URL

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Open the first chapter of sql - expect: The link of the first chapter has `aria-current="page"`
2. Click the link of the second sql chapter (assert it is visible first) - expect: URL path is `/kb/sql/<id2>` - expect: `kb.chapter` has `data-key=<id2>` - expect: The second link has `aria-current="page"` and the first has no `aria-current` - expect: Mutant: KnowledgeBase.tsx `aria-current={ch.id === chapter?.id ? 'page' : undefined}` → `undefined`

#### 1.3. 1.3 @REQ-KB-02 the sidebar shows 6 topics, kb-topics-more shows and folds the rest

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Open a chapter of sql - expect: `kb.topics` count is 6; `topicsMore` has `data-value` = catalog topics − 6 and `aria-expanded=false`
2. Click `topicsMore` - expect: `kb.keys(kb.topics)` equals all catalog topic ids; `aria-expanded=true`
3. Click `topicsMore` again - expect: `kb.topics` count is 6 again - expect: Mutant: KnowledgeBase.tsx `TOPICS_SHOWN = 6` → `7`

#### 1.4. 1.4 @REQ-KB-02 a current topic beyond the first six stays listed

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Open the first chapter of the LAST catalog topic - expect: `kb.keys(kb.topics)` equals the first 6 ids plus the last topic's id - expect: `topicsMore` has `data-value` = catalog topics − 7 - expect: The chapter link is visible with `aria-current="page"` - expect: Mutant: KnowledgeBase.tsx `kept` filter without `|| tp.id === chapter?.topicId`

#### 1.5. 1.5 @REQ-KB-02 the sheet strip replaces the sidebar at 900 px, not at 901 px

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. `page.setViewportSize({width:901,height:800})`, open a sql chapter - expect: `sidebar` is visible; `chapterSelect` is hidden
2. `page.setViewportSize({width:900,height:800})` - expect: `sidebar` is hidden; `back`, `chapterSelect` and `searchOpen` are visible - expect: Mutant: apps/web/src/styles/base.css `@media (max-width: 900px)` (the block with `.side { display: none }`) → `899px`

#### 1.6. 1.6 @REQ-KB-02 phone strip: back to /kb, chapter position and the search icon

**File:** `tests/e2e/kb-phone.spec.ts`

**Steps:**

1. Open the SECOND sql chapter - expect: `chapterSelect` has `data-key=<id2>` and contains the numbers 2 and the sql chapter count; `sidebar` is hidden; `kb.search` has count 0 - expect: Mutant: KnowledgeBase.tsx `findIndex(…) + 1` → without `+ 1`
2. Tap `searchOpen` - expect: `kb.search` is visible and focused - expect: Mutant: KnowledgeBase.tsx `focusOnMount={narrow && searchOpen}` → `false`
3. Tap `searchOpen` again (field is empty), then tap `back` - expect: URL path is `/kb`; `kb.home` is visible - expect: Mutant: KnowledgeBase.tsx `<Link to="/kb"` of `kb-back` → `to={`/kb/${ch?.topicId}`}`

#### 1.7. 1.7 @REQ-KB-02 phone sheet: the current chapter is marked, a pick navigates and closes it

**File:** `tests/e2e/kb-phone.spec.ts`

**Steps:**

1. Open the second sql chapter, tap `chapterSelect` - expect: `picker` is visible; `pickerTopic('sql')` has `data-state=open`; `pickerChapter(id2)` has `aria-current="page"`
2. Tap `pickerChapter` of the third sql chapter - expect: URL path is `/kb/sql/<id3>`; `kb.chapter` has `data-key=<id3>` - expect: `picker` has count 0 - expect: Mutant: KnowledgeBase.tsx picker chapter link without `onClick={onClose}`

#### 1.8. 1.8 @REQ-KB-02 phone sheet accordion: opening a topic folds the previous one

**File:** `tests/e2e/kb-phone.spec.ts`

**Steps:**

1. Open a sql chapter, tap `chapterSelect` - expect: `kb.keys(pickerTopics)` equals all catalog topic ids - expect: `kb.keys(pickerChapters)` equals the sql chapter ids
2. Tap `pickerTopic('api')` - expect: `pickerTopic('api')` is `data-state=open`, `pickerTopic('sql')` is `closed` - expect: `kb.keys(pickerChapters)` equals the api chapter ids - expect: The bounding box heights of `pickerTopic('api')` and the first `pickerChapters` are ≥ 44 - expect: Mutant: KnowledgeBase.tsx `const isOpen = tp.id === topic` → `tp.id === topic || tp.id === currentTopic`

#### 1.9. 1.9 @REQ-KB-02 phone sheet search finds chapters across topics; Escape and × return the focus

**File:** `tests/e2e/kb-phone.spec.ts`

**Steps:**

1. Open a sql chapter; focus `chapterSelect` and press Enter (webkit does not focus a button on click). Fill `pickerSearch` with '<api topic name> <title of one api chapter>' - expect: `picker` has `data-view=search`; `pickerChapter(<that api chapter>)` is visible - expect: Mutant: KnowledgeBase.tsx `idx.catalog.chapters.filter(` → `(idx.chaptersByTopic.get(currentTopic ?? '') ?? []).filter(`
2. Append ' zzqqxx' to the filter - expect: `pickerEmpty` is visible; `pickerChapters` has count 0 - expect: Mutant: KnowledgeBase.tsx `matchesAll`: `words.every` → `words.some`
3. Press Escape - expect: `picker` has count 0; `chapterSelect` is focused - expect: Mutant: KnowledgeBase.tsx ChapterSheet cleanup `opener?.focus(…)` removed
4. Press Enter on `chapterSelect`, then tap `pickerClose` - expect: `picker` has count 0; `chapterSelect` is focused - expect: Mutant: KnowledgeBase.tsx `kb-picker-close` `onClick={onClose}` removed

#### 1.10. 1.10 @REQ-KB-02 phone search strip: back and ✕ clear the query

**File:** `tests/e2e/kb-phone.spec.ts`

**Steps:**

1. Open a sql chapter, tap `searchOpen`, fill `kb.search` with 'join' - expect: `searchResults` and `searchBack` are visible; `chapterSelect` is hidden
2. Tap `searchClear` - expect: `kb.search` is empty and focused; `searchResults` has count 0 - expect: Mutant: KnowledgeBase.tsx ✕ handler without `onClear()`
3. Fill 'join' again, wait for `searchResults`, tap `searchBack` - expect: `kb.chapter` and `chapterSelect` are visible; `searchResults` has count 0 - expect: Mutant: KnowledgeBase.tsx `onBack={clear}` → `onBack={() => {}}`

#### 1.11. 1.11 @REQ-KB-02 phone empty search: 'all chapters' clears the query and opens the sheet

**File:** `tests/e2e/kb-phone.spec.ts`

**Steps:**

1. Open a sql chapter, tap `searchOpen`, fill 'zzqqxx' - expect: `searchEmpty` and `searchAll` are visible
2. Tap `searchAll` - expect: `picker` is visible; `kb.search` is empty; `searchEmpty` has count 0 - expect: Mutant: KnowledgeBase.tsx `if (narrow) setPickerOpen(true);` removed

### 2. KB-03: the chapter card

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2.1 @REQ-KB-03 title, article count and the quiz figure of the account

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. With `user`: take the first sql chapter and its questions from `catalog`; `answerAs(api,[user.token],q1,1)` (right) and `answerAs(api,[user.token],q2,0)` (wrong). Open the chapter with `authedPage` - expect: `chapterTitle` has the catalog title
2. Read the meta line - expect: `articleCount` has `data-value` = catalog `articleCount` - expect: `testsStat` has `data-total` = number of the chapter's questions in the catalog and `data-value` = 1 - expect: Mutant: KnowledgeBase.tsx `lastResult === 1` → `lastResult !== undefined`

#### 2.2. 2.2 @REQ-KB-03 links to the chapter quiz and the chapter recall

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Open the second sql chapter (one question section, has cards) - expect: `quizLink` and `quizMetaLink` are visible with `data-key` = that section id - expect: `recallLink` has `data-value` = the chapter's card count in the catalog
2. Click `quizLink` - expect: URL is `/quiz/<sectionId>` with query `ch=<chapterId>` - expect: Mutant: KnowledgeBase.tsx `quizHref` without `?ch=${chapter.id}`
3. Go back, click `recallLink` - expect: URL path is `/recall/ch/<chapterId>` - expect: Mutant: KnowledgeBase.tsx `to={`/recall/ch/${chapter.id}`}` → `to="/recall"`

#### 2.3. 2.3 @REQ-KB-03 no recall link without cards, no quiz without questions

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Open a catalog chapter that has questions and no recall cards (walked: e.g. `pw-emu`) - expect: `quizLink` is visible; `recallLink` has count 0 - expect: Mutant: KnowledgeBase.tsx `cards > 0` → `cards >= 0`
2. Open a catalog chapter with no questions (walked: `cy-10`) - expect: `chapterTitle` and `articleCount` are visible; `quizLink`, `quizMetaLink`, `endCard` and `testsStat` have count 0 - expect: Mutant: KnowledgeBase.tsx `quiz.sectionId ? `/quiz/…` : null` → always the string

#### 2.4. 2.4 @REQ-KB-03 previous and next chapter stay inside the topic

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Open the first chapter of sql (not the first catalog topic) - expect: `prevChapter` has count 0; `nextChapter` has `data-key=<id2>` - expect: Mutant: KnowledgeBase.tsx `siblings[pos - 1]` → taken from all `idx.catalog.chapters`
2. Click `nextChapter` - expect: URL path `/kb/sql/<id2>`; `kb.chapter` has `data-key=<id2>`; `prevChapter` has `data-key=<id1>`
3. Click `prevChapter` - expect: `kb.chapter` has `data-key=<id1>` - expect: Mutant: KnowledgeBase.tsx `kb-prev` `to` uses `next.id`
4. Open the last sql chapter - expect: `nextChapter` has count 0; `prevChapter` is visible

### 3. KB-05: what the user sees of the search

**Seed:** `tests/seed.spec.ts`

#### 3.1. 3.1 @REQ-KB-05 a hit opens its chapter and article

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. `hit` = first of `api.search('left join')` with `index > 0`. Open the first sql chapter, fill `kb.search` with 'left join' - expect: `searchHit(hit.articleId)` is visible
2. Click it - expect: URL path is `/kb/<topicId>/<chapterId>/<index>` - expect: `article(hit.articleId)` has `data-state=open`; `searchResults` has count 0 - expect: Mutant: KnowledgeBase.tsx hit `to` without `/${h.index}`

#### 3.2. 3.2 @REQ-KB-05 a capped result list says 40+

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Assert `api.search('the')` has 40 hits. Open a sql chapter, fill `kb.search` with 'the' - expect: `searchHits` has count 40 - expect: `searchCount` has `data-value=40` and contains '40+' - expect: Mutant: KnowledgeBase.tsx `hits.length === 40 ? '+' : ''` → `''`

#### 3.3. 3.3 @REQ-KB-05 category hits need all the words, in any case

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. Pick a catalog chapter whose title has ≥ 2 words with Cyrillic ones (walked: sql «SELECT і фільтрація»). Fill `kb.search` with its words reversed, all upper case - expect: `sectionHit(chapter.id)` is visible - expect: Mutant: KnowledgeBase.tsx `sectionHits`: `q.toLowerCase()` → `q`
2. Replace the query with the same words plus ' zzqqxx' - expect: `sectionHits` has count 0; `searchEmpty` is visible - expect: Mutant: KnowledgeBase.tsx `matchesAll`: `words.every` → `words.some`

### 4. KB-06: search on the English site

**Seed:** `tests/seed.spec.ts`

#### 4.1. 4.1 @REQ-KB-06 the English site finds English texts

**File:** `tests/e2e/kb-nav.spec.ts`

**Steps:**

1. `hit` = first of `api.search('primary key', undefined, 'en')`. Open a sql chapter with lang `en` (`/en/kb/…`), fill `kb.search` with 'primary key' - expect: `searchHit(hit.articleId)` contains `hit.title` (English) - expect: Mutant: apps/web/src/hooks/content.ts `api.search(q, lang)` → `api.search(q, 'uk')`
2. Click the hit - expect: URL path is `/en/kb/<topicId>/<chapterId>/<index>` - expect: The open article contains `hit.title`
