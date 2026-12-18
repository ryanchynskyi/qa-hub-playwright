# Phase 3, "social" block: comments, moderation, ratings, bans, overview, /projects

## Corrections by the main session

They win over the rest. The prerequisites are written; the names in `src/` differ in places:

- Client: `postComment(token, targetId, text, { anonymous, targetType })`, `voteComment`, `deleteComment`,
  `banAuthor(adminToken, commentId)` (not `chatBan`), `unban(adminToken, userId)` (not `chatUnban`),
  `adminProjects(adminToken, lang)` (returns the array), `comments(targetId)` (items),
  `commentList(targetId, { token, sort, targetType })` (`total` and items), `commentBans` is `chatBans`.
- `comments` fixture = `CommentsSheet` on `page`; a second browser: `new CommentsSheet(adminPage)`,
  `new RecallPage(adminPage)`, `new Shell(adminPage)`. `projects` fixture = `ProjectsPage` on `page`.
- Every "pass through" is a page-object method: `sheet.scopeTo(ids, patch)`, `admin.scopeRatingsTo(ids)`,
  `admin.overrideRatings / overrideFeedback / overrideBans / overrideStats`. No `page.route` in a spec.
- A comment's body is checked through `item(id)`; `item(id).markup` = elements inside `comment-text`.
- Scenario 3, step 4: assert `sendError` contains «заборонено» (the generic failure text does not), the
  only literal UI text of the block besides the number formats of scenarios 14 and 19 and «Анонім».
- Scenario 4: the owner posts nothing (one owner account, 5 comments a minute for all tests). `user`
  posts one comment, `otherUser` two; `scopeTo` patches one of `otherUser`'s to `staff: true` and the other
  one to `mine: true`. The row with `mine` has `delete` and no `ban`; the staff row has `delete` and no `ban`.
- Scenario 7, step 1: the opener's value is exactly N+1.
- Scenario 12: no random questions and no guests: `catalog.questions.slice(500 + 3 * parallelIndex)`
  gives A, B, C that nobody votes on; the accounts' votes leave with the accounts, so no `finally`.
  `user` and `otherUser` vote A up, then B down, then `user` votes C up. Orders: down B, C, A; up A, C, B;
  recent C, B, A. Assert the whole order each time. B's row: `data-value=0`, `data-total=2`.
- Scenario 17: the card comes with its own request, so `admin.firstBlock` is polled (`toHaveAttribute`).
- Scenario 19: `admin.funnel('activation')` = `{ steps, drop, stepAfterDrop }`.
- Admin names: `bans`, `ban(userId)` = `{ root, unban }`, `bansEmpty`, `ratingsTotal(key)`,
  `ratingRow(id)` = `{ root, text }`, `feedbackTile('avg' | 'open' | 'submitted')`, `onlineCounts()`.
  `projects.card(projectId)` = `{ root, toggle, question(id) }`: question ids repeat between projects.
- Scenario 20: `overrideStats` gives `attention` the counts 11 open bugs, 12 feedback without a reply, 13
  comments of the day; each card's `data-value` is its own count, then the click.
- Scenario 17 (after review): no API ping first, it would make `users >= 1` hold whatever the tab does.
  The owner tab's own `POST presence` must carry `authorization: Bearer …` (checked as a boolean, the
  token is not printed); that an account's ping counts as a user is the API test's claim.
- Scenario 23: the page text is compared as a boolean: a failure must not print the owner's texts.
  Scanned (here and in the bundle API test): name, role, summary, questions, answers. Not `period`
  (dates are in any bundle), and not a name the page title contains (the project named like the app).
- Scenario 24 (after review): question and answer are compared as booleans too (`expect.poll` on
  `includes`), never `toContainText`; step 2 ends with a reload on `/projects/` (ADM-006a).
- `nav-projects` is `shell.link('projects')`.
- Tags go into `tag`, never into the title.

## Application Overview

Comments under quiz questions and recall cards, moderation, the owner's ratings, bans, overview and /projects. App http://localhost:4273 (uk, path routes), seed tests/seed.spec.ts, project desktop. Each scenario starts from a fresh state.

## Conventions for every scenario

- **Comment on a known question:** start `quiz.gotoQuick(sectionId)`, read `quiz.currentQuestionId()`, arrange comments through the API, **then** answer (`quiz.answer(0)`). The app fetches comments only when the verdict appears, so no `recordAnswer` is needed. For a card: start a session, read `recall.currentCardId()`, arrange, then `recall.showAnswer()`.
- Rows are found by own comment id, question id or user id. Parallel tests may comment on the same question: order and "best" scenarios use `sheet.scopeTo(ids)`.
- An account may post 5 comments a minute: no scenario posts more than 3 per account.
- Visible before use: assert a control visible before clicking it. A request is proved by `recordUrls` plus `expect.poll`, never by `waitForRequest`.
- Owner: `adminPage` / `adminToken`. Never ban the owner. Every ban is lifted in `finally` (`api.chatUnban`). The owner never answers quiz questions; in sheet moderation the owner only reveals a recall card (no rating).

## Prerequisites (main session writes these before the generator)

`src/api/schemas.ts`: `Comments.items` = `{ id: number, author: string | null, text: string }`, plus `total: number`.

`src/api/client.ts`:

- `postComment(token, targetId, text, targetType: 'question' | 'card' = 'question'): Promise<CommentCreated>`
- `voteComment(token, commentId: number, value: -1 | 0 | 1): Promise<void>`: POST `comments/:id/vote` `{ value }`, 200
- `deleteComment(token, commentId: number): Promise<void>`: DELETE `comments/:id`, 204
- `chatBan(adminToken, commentId: number): Promise<void>`: POST `admin/chat/ban` `{ commentId }`, 204
- `chatUnban(adminToken, userId: string): Promise<void>`: POST `admin/chat/unban` `{ userId }`, 204 (`userId` = `api.me(token).id`)
- `adminProjects(adminToken, lang: Lang = 'uk')`: GET `admin/projects?lang=` → `{ projects: { id, name, role, period, summary, questions: { id, question, answer }[] }[] }`
- `rateQuestion(questionId, value, { raterId })` already exists.

`src/components/comments-sheet.ts` + fixtures `comments` (on `page`); the owner's is `new CommentsSheet(adminPage)`:

- `opener` comments-open, `root` comments-sheet, `close` comments-close, `list` comments-list, `rows` comment
- `input` comments-input, `anonymous` comments-anonymous (tick it through the label that wraps it), `send` comments-send, `sendError` comments-send-error, `notice` comments-notice
- `login` comments-login, `voteHint` comment-vote-signin, `best` comment-best
- `sort(key: 'top' | 'new')`: comments-sort, `data-key`
- `item(id: number)` → `{ row (comment, data-key), up comment-up, down comment-down, score comment-score, text comment-text, author comment-author, best comment-best, delete comment-delete, ban comment-ban }`
- `open(): Promise<void>` (click `opener`, expect `root`), `keys(): Promise<number[]>`, `post(text: string, anonymous?: boolean): Promise<number>` (returns the new id from the 201 response)
- `scopeTo(ids: number[], patch?: Record<number, { staff?: boolean }>): Promise<void>`: `page.route` on `comments?*`, real response passed through, `items` filtered to `ids`, only the listed fields changed; `total` stays.

`src/pages/admin-page.ts` additions:

- `ratings` admin-ratings; `ratingsUp/ratingsDown/ratingsQuestions` admin-ratings-up/-down/-questions; `ratingsSort(key: 'down'|'up'|'recent')` admin-ratings-sort `data-key`; `ratingsTable` admin-ratings-table; `ratingRows` / `ratingRow(questionId)` admin-rating-item `data-key` (`data-value` up, `data-total` down); `ratingsEmpty` admin-ratings-empty
- `feedbackAvg/feedbackOpen/feedbackSubmitted` admin-feedback-avg/-open/-submitted
- `chatBans` admin-chat-bans; `chatBan(userId)` admin-chat-ban `data-key`; `unban(userId)` = admin-chat-unban inside it; `chatBansEmpty` admin-chat-bans-empty
- `online`, `onlineGuests`, `onlineUsers` (admin-online, -guests, -users); `attention(key: 'bugs'|'feedback'|'comments')`; `funnel(key)` admin-funnel; `funnelSteps(key)` admin-funnel-step inside it; `funnelDrop(key)` admin-funnel-drop inside it; `umamiLink` admin-umami-link

`src/pages/projects-page.ts` + fixture `projects`: `root` projects-page, `signIn` projects-signin, `signInLink` projects-signin-link, `forbidden` projects-forbidden, `cards` project-card, `card(id)`, `questions` project-question, `question(id)`. `Shell.link()` also accepts `'projects'` (nav-projects).

`src/helpers/visibility.ts`: `setVisibility(page: Page, state: 'visible' | 'hidden'): Promise<void>` (redefine `document.visibilityState`, dispatch `visibilitychange`).

## API tests (written by the main session in tests/api)

401/403/404/429 of comments, votes and deletes, `own_comment`, `chat_banned`, `cannot_ban_admin`, trimming and length, no author ids or emails (an anonymous comment has `author: null` for another account), comment and ratings sort, presence counts, GET /admin/projects, project text absent from the guest bundle and prerendered HTML.

## Already covered, not re-planned

- `quiz-feedback.spec.ts` (QUIZ-19): the opener appears only after the verdict and its number equals the API total on a quiz question. Scenario 5 adds the request and the sheet.
- admin-inbox (delete/ban in the Inbox, order, status), admin-tabs, admin-access, quiz-rating, tests/api community/security/quiz-ratings.

## Checklist ids

| id         | scenarios                                                                                                                                             |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| QUIZ-037   | 5                                                                                                                                                     |
| QUIZ-038   | 2, 7, 8, 9, 10                                                                                                                                        |
| QUIZ-039   | 11                                                                                                                                                    |
| RECALL-018 | 6 (best mark: 10, same drawer)                                                                                                                        |
| ADM-005    | 14, 15, 16. Item content and status toggle are not in this brief (inbox rows are covered by admin-inbox; screenshot thumbnails are still an open gap) |
| ADM-006a   | 22, 23, 24 (bundle and prerender text: API tests)                                                                                                     |
| ADM-007    | 12, 13                                                                                                                                                |
| ADM-009    | 3, 4, 15 (403 code: API tests)                                                                                                                        |
| ADM-012    | 19, 20, 21 (link absent without `VITE_UMAMI_WEBSITE_ID`: see Differences and ambiguities)                                                             |
| ADM-013    | 17, 18                                                                                                                                                |

## Differences and ambiguities

1. QUIZ-039 says guest arrows are disabled. The app keeps them enabled; a click shows `comment-vote-signin` and sends nothing. The plan follows the app and SOC-09.
2. QUIZ-038 says one's own comment has disabled arrows. The app renders no arrows on it.
3. ADM-009 "not on staff comments": the owner is the only admin, so every real staff comment is also the owner's own. The two conditions are told apart only by a passed-through list with `staff` changed (scenario 4).
4. The `done` state of `comment-ban` lives in the component: close and reopen the sheet and the banned author's comment shows `idle` again. Not in the requirement, not planned.
5. The owner also gets `comment-delete` on everybody's comment (moderation); SOC-06 does not name it for the sheet, and deletion by the owner is covered in the Inbox.
6. The build has `VITE_UMAMI_WEBSITE_ID`, so "no link without the id" cannot be shown here (the app's own unit test `Admin.test.ts` covers it).
7. Escape closes the sheet through two handlers (document and the panel), so removing only one is not a mutant that can be killed.
8. The ratings API returns at most 200 rows: in a database with very many rated questions, the own rows of scenario 12 could fall outside `down`/`up`.

## Ideas (outside the requirements)

Enter inside the sheet does not advance the quiz; delete disarm by keyboard; `comments-error` when the list fails to load; a failed unban shows nothing to the owner; `nav-projects` in the phone's «Ще» sheet; `admin-activation-early` for the 7-day period.

## Test Scenarios

### 1. SOC-04 Markup in a comment is text

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1. @REQ-SOC-04 A comment with markup is shown as plain text in the sheet

**File:** `tests/e2e/comments.spec.ts`

**Steps:**

1. Guest: start a quick run; `user` posts `<img src=x onerror="window.__xss=1"> <b>bold</b> <marker>` to the current question through the API. - expect: The question is visible.
2. Answer and open the sheet. - expect: `item(id).text` is visible and `toHaveText` equals the posted string literally.
3. Inspect the text element and the window. - expect: It has 0 `img` and `b` descendants. - expect: `window.__xss` is undefined. - expect: Mutant: apps/web/src/views/Comments.tsx, `{c.text}` in comment-text → `dangerouslySetInnerHTML={{ __html: c.text }}`.

### 2. SOC-06 Delete and ban from the sheet

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2. @REQ-SOC-06 An account deletes its own comment in two clicks and has no delete or ban on somebody else's

**File:** `tests/e2e/comment-moderation.spec.ts`

**Steps:**

1. `authedPage`: quick run; `user` and `otherUser` each post one comment to the question through the API; answer; open the sheet. Record URLs containing `/api/comments/<ownId>`. - expect: Both rows are visible. - expect: The other row has 0 `delete` and 0 `ban`. - expect: Own `delete` is visible with `data-state=idle`. Read the opener's `data-value` as N.
2. Click own `delete`. - expect: `data-state=confirm`, the row is still visible.
3. Click into `input` (focus leaves the button). - expect: `delete` is `data-state=idle`; no DELETE URL recorded.
4. Click `delete` twice. - expect: The own row has count 0, the other row stays. - expect: Opener `data-value` = N-1. - expect: The recorded URL list has 1 entry; `api.comments(id)` no longer has the own id.
5. Mutants. - expect: Comments.tsx: `if (!armed) setArmed(true); else void onDelete();` → `void onDelete()`. - expect: Comments.tsx: `canDelete={c.mine || cm.isAdmin}` → `canDelete={true}`.

#### 2.2. 3. @REQ-SOC-06 The owner bans a comment's author in two clicks; the author cannot post and is in the Бани tab

**File:** `tests/e2e/comment-moderation.spec.ts`

**Steps:**

1. `adminPage`: start a recall session, read the card id; `user` posts to that card (`targetType 'card'`); reveal and open the sheet. Record URLs containing `/admin/chat/ban` (the POST). In `finally` unban `user`. - expect: `item(id).ban` is visible, `data-state=idle`.
2. Click `ban` once. - expect: `data-state=confirm`; no recorded URL.
3. Click `ban` again. - expect: `data-state=done` and the button is disabled. - expect: The recorded list has exactly 1 POST URL; `api.chatBans` contains `user.email`.
4. `authedPage` (the author): quick run, answer, open the sheet, type a text and click send. - expect: `sendError` has text «Тобі заборонено писати коментарі.». - expect: The input still holds the text; no row with it.
5. `adminPage`: open `/admin?tab=bans`. - expect: `chatBan(userId)` is visible and contains the author's email and display name. - expect: Mutant: Comments.tsx, remove `return;` after `setBanArmed(true)` in the ban button's onClick.

#### 2.3. 4. @REQ-SOC-06 comment-ban is absent on the owner's own comment and on a staff comment

**File:** `tests/e2e/comment-moderation.spec.ts`

**Steps:**

1. `adminPage`: recall session, read the card id. Post to the card: owner (`adminToken`), `user`, `otherUser`. `scopeTo` the three ids with a patch: the owner's comment `staff: false`, `otherUser`'s `staff: true` (passed-through response, only `staff` changed). Delete the owner's comment with `api.deleteComment` in `finally`. - expect: Three posts succeed.
2. Reveal the card and open the sheet. - expect: All three rows are visible. - expect: `user`'s row has a visible `ban` (control). - expect: The owner's own row has 0 `ban`. - expect: `otherUser`'s row (staff) has 0 `ban`.
3. Mutants. - expect: Comments.tsx: `canBan={cm.isAdmin && !c.mine && !c.staff}` → drop `&& !c.staff`. - expect: The same expression → drop `&& !c.mine`.

### 3. SOC-07 Access after the verdict

**Seed:** `tests/seed.spec.ts`

#### 3.1. 5. @REQ-SOC-07 Quiz: no opener and no GET /comments before the check; the sheet closes by × and Escape with focus back

**File:** `tests/e2e/comments.spec.ts`

**Steps:**

1. Guest: `recordUrls(page, '/api/comments?')`, start a quick run. - expect: The question is visible, `opener` has count 0, the URL list is empty.
2. Answer. - expect: `opener` is visible; the URL list becomes non-empty (poll).
3. Open the sheet and click ×. - expect: The sheet was visible and now has count 0. - expect: `opener` is focused.
4. Open again and press Escape. - expect: The sheet has count 0, `opener` is focused.
5. Mutants. - expect: apps/web/src/views/QuestionCard.tsx: render `{actionsExtra}` outside the answered (feedback) block. - expect: Comments.tsx: remove `opener?.focus({ preventScroll: true })`.

#### 3.2. 6. @REQ-SOC-07 Recall: comments only on a revealed card, with the total; Escape leaves the rating buttons

**File:** `tests/e2e/comments.spec.ts`

**Steps:**

1. Guest: record `/api/comments?` URLs, start a recall session, read the card id, `user` posts one comment to the card. - expect: The front is visible, `opener` count 0, URL list empty.
2. Capture the GET /comments response and reveal the card. - expect: `opener` is visible, `data-state=ready`, `data-value` = the response's `total` (>= 1).
3. Open the sheet, close with ×. - expect: The own comment's row was visible; `opener` is focused.
4. Open again, press Escape. - expect: The sheet has count 0, `opener` focused, the three `recall-rate` buttons are visible, the card is still `back`.
5. Mutant. - expect: apps/web/src/views/RecallSession.tsx: move `<CommentsOpener key={card.id} …>` to the front side of the card.

### 4. SOC-08 Posting, voting, sorting

**Seed:** `tests/seed.spec.ts`

#### 4.1. 7. @REQ-SOC-08 An account posts by name and anonymously

**File:** `tests/e2e/comments.spec.ts`

**Steps:**

1. `authedPage`: quick run, answer, open the sheet; read the opener's `data-value` as N. Post a marked text through the composer. - expect: The new row is visible with `data-state=mine`, author `data-state=named` containing `user.displayName`. - expect: The input is empty; opener `data-value` = N+1 or more (parallel posts do not reload this list, so exactly N+1).
2. Tick `anonymous`, post a second marked text. - expect: Its author is `data-state=anonymous`, contains «Анонім» and not the display name.
3. Read `api.comments(questionId)` without a token. - expect: The first id has `author` = the display name, the second `author: null` (the UI sent the flag).
4. Mutants. - expect: Comments.tsx: `api.postComment(targetType, targetId, sent.trim(), anonymous)` → last argument `false`. - expect: Comments.tsx, `posted`: `total: (d?.total ?? 0) + 1` → `d?.total ?? 0`.

#### 4.2. 8. @REQ-SOC-08 A vote toggles on and off, switches from up to down; one's own comment has no arrows

**File:** `tests/e2e/comments.spec.ts`

**Steps:**

1. `authedPage`: quick run; `otherUser` and `user` each post a comment through the API; answer; open. Record URLs containing `/vote`. - expect: The other row has visible `up`/`down`, both `off`, score 0. - expect: The own row has 0 `up` and 0 `down`.
2. Click `up`. - expect: `up` is `on`, score 1; the URL list has 1 entry.
3. Click `up` again. - expect: `up` is `off`, score 0; 2 entries.
4. Click `up` (wait for 3 entries and `aria-disabled` gone), then `down`. - expect: `down` is `on`, `up` is `off`, score -1.
5. Mutants. - expect: apps/web/src/lib/comments.ts: `current === pressed ? 0 : pressed` → `pressed`. - expect: Comments.tsx: `{!c.mine && arrow(1)}` → `{arrow(1)}`.

#### 4.3. 9. @REQ-SOC-08 A failed vote is rolled back with a notice

**File:** `tests/e2e/comments.spec.ts`

**Steps:**

1. `authedPage`: quick run; `otherUser` posts; answer; open. `restore = breakApi(page, 'comments/<id>/vote', 500)`; record `/vote` URLs. - expect: `up` is visible, `off`, score 0, `notice` count 0.
2. Click `up`. - expect: The URL list has 1 entry; `notice` is visible. - expect: `up` is `off`, score 0.
3. `restore()`, click `up` again. - expect: `up` is `on`, score 1, `notice` count 0. - expect: Mutant: Comments.tsx, remove `patch(c.id, () => c);` in the vote's catch.

#### 4.4. 10. @REQ-SOC-08 Sort «Корисні»/«Нові» and the best mark only on a top comment with a score

**File:** `tests/e2e/comments.spec.ts`

**Steps:**

1. `authedPage`: quick run; `otherUser` posts A then B through the API; `scopeTo([A,B])` (real list, only filtered); answer; open. - expect: Both rows visible, `sort('top')` is `on`, `best` count 0 (both scores 0).
2. Click `up` on A (wait for score 1), click «Нові». - expect: `sort('new')` `on`, `sort('top')` `off`; `keys()` = [B, A]; `best` count 0.
3. Click «Корисні». - expect: `keys()` = [A, B]; `item(A).best` is visible, `best` count 1.
4. Click «Нові», then `up` on B (B is first with score 1). - expect: `item(B).score` = 1, `best` count 0.
5. Mutants. - expect: Comments.tsx: drop `&& cm.sort === 'top'` from `best`. - expect: Comments.tsx: `c.score > 0` → `c.score >= 0`. - expect: Comments.tsx: `api.comments(targetType, targetId, sort)` → `api.comments(targetType, targetId, 'top')`.

### 5. SOC-09 Guests

**Seed:** `tests/seed.spec.ts`

#### 5.1. 11. @REQ-SOC-09 A guest reads, gets the sign-in link instead of the composer, and an arrow click sends no vote

**File:** `tests/e2e/comments.spec.ts`

**Steps:**

1. Guest: record `/vote` URLs; quick run of section S; `user` posts; answer; open. - expect: The row and its text are visible. - expect: `input` and `send` have count 0. - expect: `login` is visible with `href=/login?next=%2Fquiz%2F<S>`.
2. Click `up`. - expect: `voteHint` is visible; `up` stays `off`, score 0.
3. Click `login`. - expect: URL is `/login?next=%2Fquiz%2F<S>`. - expect: The `/vote` URL list is empty (scenario 8 is the control: a signed-in click fills it).
4. Mutant. - expect: Comments.tsx: remove `return;` after `setHint(true)`.

### 6. ADM-05 Ratings and the feedback counters

**Seed:** `tests/seed.spec.ts`

#### 6.1. 12. @REQ-ADM-05 Ratings: the row of a question and the sort chips

**File:** `tests/e2e/admin-ratings-bans.spec.ts`

**Steps:**

1. Pick three random questions A, B, C of a large section. Guest votes by random `raterId`, in this order: A 3×up, B 3×down then 1×up, C 1×up. Pass `admin/question-ratings*` through with `items` filtered to A, B, C. Record those URLs. Open `/admin?tab=content`. Withdraw the votes in `finally`. - expect: `ratingsTable` is visible, `data-state=down`, `ratingRows` count 3, the first is B. - expect: `ratingRow(B)` has `data-value=1`, `data-total=3` and contains B's section id; its first cell `title` = B's question text.
2. Click chip «up». - expect: A URL with `sort=up` is recorded; `aria-pressed=true`; table `data-state=up`; first row A.
3. Click chip «recent». - expect: A URL with `sort=recent` is recorded; table `data-state=recent`; first row C.
4. Mutants. - expect: apps/web/src/views/admin/Ratings.tsx: `api.adminQuestionRatings(sort)` → `api.adminQuestionRatings('down')`. - expect: Ratings.tsx: row `data-value={i.up}` → `{i.down}`.

#### 6.2. 13. @REQ-ADM-05 Ratings: totals, and the empty note with no votes

**File:** `tests/e2e/admin-ratings-bans.spec.ts`

**Steps:**

1. Pass `admin/question-ratings*` through with only `totals` = {up: 41, down: 7, questions: 13} and `items` = []. Open `/admin?tab=content`. - expect: `ratings` is visible; `ratingsUp/Down/Questions` have `data-value` 41 / 7 / 13.
2. Read the list area. - expect: `ratingsEmpty` is visible; `ratingsTable` and `ratingRows` have count 0.
3. Mutants. - expect: Ratings.tsx: `items.length ? (` → `true ? (`. - expect: Ratings.tsx: `data-value={totals.up}` → `{totals.down}`.

#### 6.3. 14. @REQ-ADM-05 The Inbox's feedback card shows total, open and the average rating

**File:** `tests/e2e/admin-ratings-bans.spec.ts`

**Steps:**

1. Pass `admin/feedback` (GET) through with only `total: 4321`, `open: 17`, `averageRating: 3.25`. Open `/admin?tab=inbox`. - expect: `feedbackSubmitted` `data-value=4321`, `feedbackOpen` 17, `feedbackAvg` 3.25 and it contains «3,25».
2. Change the override to `averageRating: null` and reload. - expect: `feedbackAvg` is visible with `data-value=""` and contains «—».
3. Mutant. - expect: apps/web/src/views/admin/Inbox.tsx: `data-value={feedback.averageRating ?? ''}` → `{feedback.open}`.

### 7. ADM-06 Bans tab

**Seed:** `tests/seed.spec.ts`

#### 7.1. 15. @REQ-ADM-06 Unban removes the row and the author can post again

**File:** `tests/e2e/admin-ratings-bans.spec.ts`

**Steps:**

1. `user` posts a comment; owner bans it through the API; open `/admin?tab=bans` (`finally`: unban). - expect: `chatBan(userId)` is visible with the author's email; `unban(userId)` is visible.
2. Click `unban(userId)`. - expect: `chatBan(userId)` has count 0; `api.chatBans` no longer has the email.
3. `authedPage`: quick run, answer, open the sheet, post a text in the composer. - expect: The own row with the text is visible; `sendError` count 0.
4. Mutant. - expect: apps/web/src/views/Admin.tsx: remove `await qc.invalidateQueries(…admin-chat-bans…)` in `unban`.

#### 7.2. 16. @REQ-ADM-06 The empty note of the Бани tab

**File:** `tests/e2e/admin-ratings-bans.spec.ts`

**Steps:**

1. Pass `admin/chat/bans` through with the list replaced by [] (only the items changed). Open `/admin?tab=bans`. - expect: `chatBansEmpty` is visible; `chatBans` `data-value=0`; admin-chat-ban count 0 (scenario 15 is the control with a row).
2. Mutant. - expect: apps/web/src/views/admin/Content.tsx, BanList: `bans.length ? (` → `true ? (`.

### 8. ADM-09 Огляд

**Seed:** `tests/seed.spec.ts`

#### 8.1. 17. @REQ-ADM-09 «Онлайн зараз» is the first block and total = guests + users

**File:** `tests/e2e/admin-overview.spec.ts`

**Steps:**

1. Open `/admin`. - expect: `online` is visible. - expect: The first element with a test id inside `admin.panel` is `admin-online`.
2. Read the three `data-value`s in one `evaluate` (the card refreshes). - expect: total = guests + users; total >= 1; users >= 1 (the owner's tab).
3. Mutants. - expect: apps/web/src/views/admin/Overview.tsx: move `{top}` below `<Attention …/>`. - expect: apps/web/src/views/admin/Online.tsx: `value={data.total}` → `value={data.guests}`.

#### 8.2. 18. @REQ-ADM-09 A visible tab pings at once and each minute, a hidden one does not

**File:** `tests/e2e/admin-overview.spec.ts`

**Steps:**

1. Guest: `page.clock.install()`, `recordUrls(page, '/api/presence')`, open `dash`. - expect: The dashboard is visible; the list reaches 1 entry (poll).
2. `page.clock.runFor(60_000)`. - expect: 2 entries.
3. `setVisibility(page,'hidden')`, `runFor(180_000)`, then `setVisibility(page,'visible')`. - expect: Exactly 3 entries (the one on becoming visible; none while hidden).
4. Mutants. - expect: apps/web/src/lib/presence.ts: drop `if (doc.visibilityState === 'visible')`. - expect: presence.ts: `PING_MS = 60_000` → `120_000`.

#### 8.3. 19. @REQ-ADM-09 The activation funnel reads N · P% of the first step, with the drop above the step after the biggest one

**File:** `tests/e2e/admin-overview.spec.ts`

**Steps:**

1. Pass `admin/stats*` through changing only the counts of the `activation` funnel, in step order: 200, 150, 60, 50, 2 (the last is `activeDay7`; keys stay as served). Open `/admin` (30 days). - expect: 5 `funnelSteps` are visible with those `data-value`s.
2. Read the rows. - expect: They contain «200 · 100%», «150 · 75%», «60 · 30%», «50 · 25%», «2 · 1%» in order.
3. Read the drop line. - expect: `funnelDrop` count 1, contains «−60%». - expect: Its next sibling is the third step (`data-key` = the third served key), not `activeDay7`.
4. Mutants. - expect: apps/web/src/views/admin/parts.tsx: `rows.slice(0, nestedEnd)` → `rows`. - expect: parts.tsx: `share(r.count, first)` → `share(r.count, rows[i - 1]?.count ?? first)`.

#### 8.4. 20. @REQ-ADM-09 Attention cards lead to the Inbox with their type filter

**File:** `tests/e2e/admin-overview.spec.ts`

**Steps:**

1. Open `/admin`; for each pair bugs→bug, feedback→feedback, comments→comment: go to `/admin`, assert the card visible, click it. - expect: URL has `tab=inbox&type=<type>`. - expect: `filter(<type>)` is `data-state=active`.
2. Mutant. - expect: apps/web/src/views/admin/Overview.tsx: `type: 'comment'` → `type: 'comments'`.

#### 8.5. 21. @REQ-ADM-09 The Umami link of «Аналітика» opens a new tab

**File:** `tests/e2e/admin-overview.spec.ts`

**Steps:**

1. Open `/admin?tab=analytics` (do not click: the link leaves the machine). - expect: `umamiLink` is visible.
2. Read its attributes. - expect: `href` matches `^https://cloud\.umami\.is/websites/[0-9a-f-]{36}$`, `target=_blank`, `rel` contains `noopener`.
3. Mutant. - expect: apps/web/src/views/admin/Analytics.tsx, UmamiCard: remove `target="_blank"`.

### 9. ADM-10 /projects

**Seed:** `tests/seed.spec.ts`

#### 9.1. 22. @REQ-ADM-10 A guest is asked to sign in and has no Projects link

**File:** `tests/e2e/projects.spec.ts`

**Steps:**

1. Guest: open `/projects`. - expect: `signIn` and `signInLink` are visible; `cards` count 0; `nav-projects` count 0.
2. Click the link. - expect: URL is `/login?next=/projects` (compare the decoded `next`).
3. Mutant. - expect: apps/web/src/views/Projects.tsx: `to="/login?next=/projects"` → `to="/login"`.

#### 9.2. 23. @REQ-ADM-10 A regular account is refused and sees no project text

**File:** `tests/e2e/projects.spec.ts`

**Steps:**

1. Fetch `adminProjects(adminToken)`; open `/projects` on `authedPage`. - expect: `forbidden` is visible.
2. Check the page. - expect: `cards` and `questions` have count 0. - expect: `main` contains no project's name, summary or first question. - expect: `nav-projects` count 0 (scenario 24 is the control: the owner has it).
3. Mutant. - expect: apps/web/src/Layout.tsx, admin hook: `return !!userId && !!data?.isAdmin` → `return !!userId`.

#### 9.3. 24. @REQ-ADM-10 The owner gets the link and every question with its answer, in both languages, after a reload too

**File:** `tests/e2e/projects.spec.ts`

**Steps:**

1. `adminPage`: fetch `adminProjects` uk and en. Click `nav-projects`. - expect: The link was visible; `root` visible; card keys equal the API ids in order. - expect: Only the first card is open.
2. Open every other card by its summary. - expect: For every API question, `question(id)` is visible and contains its question and answer.
3. Open `en/projects`. - expect: `html[lang=en]`; the first question contains the English question and answer from the API.
4. Reload. - expect: URL still `/en/projects`; the same English first question is visible.
5. Mutants. - expect: apps/web/src/views/Projects.tsx: `api.adminProjects(lang)` → `api.adminProjects()`. - expect: Projects.tsx: `open={i === 0}` → `open`.
