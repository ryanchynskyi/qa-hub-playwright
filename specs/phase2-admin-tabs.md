# Phase 2: admin tabs and inbox (ADM-07, ADM-08)

## Corrections by the main session

These win over the rest of the plan. Checked against the app at `320dde4e`.

- The prerequisites exist; read them first: `src/pages/admin-page.ts` (fixture `admin`) and
  `src/api/client.ts`. Names differ from the plan below: `commentContext`, `commentDelete` and
  `commentBan` instead of `commentBody.*`; `row(kind, id)` has `head`, `toggle`, `select` (no
  `close`); `tabStrip()` returns `{ overflow, scrollLeft, pageOverflow }` (1.6: `overflow` > 0 and
  `pageOverflow` = 0, `scrollLeft` 0, then > 0); `chipCounts()` returns the five counts in the order
  all, bug, feedback, comment, asked (2.3: `[3, 1, 1, 1, 0]`, `[1, 1, 0, 0, 0]`, `[4, 2, 1, 1, 0]`).
  `postComment` returns `{ id }`, a number.
- `rowKeys()` and `chipCounts()` read once: always `expect.poll(() => admin.rowKeys()).toEqual([...])`.
- Tags go into `tag`, never into the title: `{ tag: ['@REQ-ADM-07'] }`.
- No `statsRequest(days)`: a bare wait dies by timeout, and a mutant killed by a timeout counts as
  `error`. Start `const asked = admin.recordPeriods()` before the click and prove the request with
  `await expect.poll(asked).toEqual(['7', '90', '30'])`.
- 1.1: the six tabs are a constant list in the spec; assert `panel`, `tab` and `tabContent` (a block
  only that tab has) in the loop, no `if`.
- 1.6: `swipeTabs()` proves the scroll before the click on `bans`: Playwright's own scroll into view
  also works on `overflow-x: hidden`.
- 2.5: the bug, the feedback and the comment all have the second line; `row().item` is the row with
  its body.
- 2.9, 2.10: after the first click load the inbox again and expect `idle`, then click twice; one API
  read right after the click is a race.
- 2.8: without bug H. Whether a ticked row hidden by the search must be closed is a question for the
  app's owner, so no test fixes today's answer. Three rows: the ticked bug, the ticked feedback and
  the unticked bug U; after the click only U is left, and under `all` the two are `done`, U `open`.
- 2.7: the author name is at most 60 characters; `uniqueText('author')` fits.
- 2.5 does not need a text locator: `admin.bug(id)` wraps the row and its body.
- Never `admin-inbox-select-all`, never close or delete a row the test did not create.
- The `Mutant:` lines are for the main session, not steps.

## Application Overview

`/admin` of QA Interview Hub as the owner (`admin@example.test`, fake Google): the tabs and the period (ADM-07, checklist ADM-010) and the Інбокс tab (ADM-08, checklist ADM-011). Walked live on 2026-12-16 at http://localhost:4273, projects `desktop` and `phone` (390px).

Target files: `tests/e2e/admin-tabs.spec.ts` (scenarios 1.x), `tests/e2e/admin-inbox.spec.ts` (scenarios 2.x). All run in the `desktop` project; 1.5 and 1.6 get the phone viewport with `test.use` as in `tests/e2e/sql-phone.spec.ts`, so no `@responsive` tag.

## Already proven by existing tests (not re-planned)

- **ADM-010**: no claim. `admin.spec.ts` only sees a KPI tile on plain `/admin` (which happens to be on Огляд); it asserts neither the active tab nor any URL. `admin-access.spec.ts` covers guest / non-admin only.
- **ADM-011, "newest first"**: partly, `admin-bugs.spec.ts` test 1 proves it for two bugs. Order across kinds is not proven: scenario 2.1.
- **ADM-011, "a row expands to its body and actions"**: partly. `admin-bugs.spec.ts` test 2 expands a bug and uses `admin-bug-toggle` (done and reopen); `admin-reply-form.spec.ts` expands a feedback row and uses the whole reply form; `tests/clock/asked.spec.ts` expands an own-question row. Body text, collapse and the comment's actions are not proven: scenario 2.5.
- **ADM-011, chips**: `tests/clock/asked.spec.ts` clicks the `asked` chip only. The four chips of ADM-011 and all counts are not proven: 2.2, 2.3.
- **ADM-011, status default, search, «Закрити вибрані», delete, ban**: not proven (`AdminPage.reload()` sets the status to `all`).

## Checklist ids

- ADM-010: 1.1, 1.2 (tabs), 1.3, 1.4 (period), 1.5, 1.6 (phone).
- ADM-011: 2.1 (order), 2.2 (chip filter), 2.3 (chip counts), 2.4 (status), 2.5 (expand), 2.6, 2.7 (search), 2.8 (bulk close), 2.9 (delete), 2.10 (ban).

## Data rules (parallel runs)

- `marker = uniqueText('inbox')`. Every bug, feedback and comment of a test has the marker in its text (exception: the route/author bug of 2.7 has its own unique route and author instead).
- Fill the search with the marker **before** asserting a list, ticking a row or clicking `admin-inbox-close-selected`. Never click `admin-inbox-select-all`. Tick only rows located by the test's own ids.
- Comments: author is the `user` fixture (deleted after the test, which also removes its comments and its ban), target `catalog.questions[0]!.id`. No ban on any other account.
- No server clock, no sign-out of the owner.

## How each chip count is proven

Checked live: **the search does not narrow the chip counts** (with 3 rows shown the chips still read 392/200/191/1/0), so search cannot prove them. The counts are computed in the browser from the four list responses. A test therefore installs `admin.scopeInboxTo(marker)` before loading the inbox: a `page.route` on the owner's page that fetches the real responses and keeps only items whose `text` contains the marker. Verified live: the app then renders exactly 3/1/1/1/0 for one bug + one feedback + one comment.

| chip                  | how it is proven                                                  | value in 2.3, status open / done / all |
| --------------------- | ----------------------------------------------------------------- | -------------------------------------- |
| `all` (Усі)           | exact `data-value` on marker-scoped responses                     | 3 / 1 / 4                              |
| `bug` (Баги)          | same; one own bug open, one own bug closed by the API             | 1 / 1 / 2                              |
| `feedback` (Відгуки)  | same; one own open feedback                                       | 1 / 0 / 1                              |
| `comment` (Коментарі) | same; one own comment (comments are never `done`)                 | 1 / 0 / 1                              |
| `asked` (Питання)     | same; the test creates none, so 0 is exact (not named by ADM-011) | 0 / 0 / 0                              |

## Prerequisites

The main session adds these before the generator runs. All test ids are from `test-ids.md`.

`src/api/client.ts`

- `sendBugReport(text: string, token?: string, route: string = UPLOAD_CONTEXT.route)`: optional route, for 2.7.
- `sendFeedback(rating: number, token?: string, text?: string)`: optional `text` (the API accepts it), for the marker.
- `postComment(token, targetId, text): Promise<number>`: return the created `id` (201 body has `id`), for locating the row by key.
- `updateDisplayName(token: string, displayName: string): Promise<void>`: `PATCH me` with `{ displayName }`, expects 200.
- `chatBans(adminToken: string): Promise<{ userId: string; email: string }[]>`: `GET admin/chat/bans`, add a zod schema in `schemas.ts`.
- `setBugStatus` and `comments(targetId)` already exist.

`src/pages/admin-page.ts`

- `tab(key: AdminTabKey): Locator` = `byTestId(page, 'admin-tab', key)`; `type AdminTabKey = 'overview'|'courses'|'analytics'|'inbox'|'content'|'bans'`.
- `panel: Locator` = `admin-panel` (asserted by `data-key`).
- `period(days: 7|30|90): Locator` = `admin-period` with `data-value`; `periodButtons: Locator` = `admin-period`; `periodSelect: Locator` = `admin-period-select`.
- `tabStrip(): Promise<{ scrollWidth: number; clientWidth: number; scrollLeft: number; pageWidth: number; viewportWidth: number }>`: evaluates the parent element of `admin-tab[data-key=overview]`, plus `document.documentElement.scrollWidth` and `innerWidth`.
- `open(query = ''): Promise<void>`: `goto('admin' + query)` and wait for `root`.
- `statsRequest(days: 7|30|90): Promise<Request>`: `page.waitForRequest` for GET whose URL ends with `/admin/stats?days=${days}`; call before the click or navigation.
- `openInbox(search: string): Promise<void>`: `goto('admin?tab=inbox')`, wait for `admin-inbox`, fill `admin-inbox-search`. Unlike `reload()`, it does **not** touch the status select.
- `scopeInboxTo(marker: string): Promise<void>`: `page.route(/\/api\/admin\/(bug-reports|feedback|comments|asked)(\?|$)/)`; non-GET → `route.fallback()`; GET → `route.fetch()`, filter `json.items` by `item.text.includes(marker)`, set `nextCursor = null` when the key exists, `route.fulfill({ response, json })`.
- `search: Locator` = `admin-inbox-search`; `status: Locator` = `admin-inbox-status`; `inboxRows: Locator` = `admin-inbox-item`; `inboxEmpty: Locator` = `admin-inbox-empty`; `closeSelected: Locator` = `admin-inbox-close-selected`.
- `row(kind: 'bug'|'feedback'|'comment', id: number|string)`: returns `{ head, toggle, select, close }` where `head` = `[data-testid="admin-inbox-item"][data-value=kind][data-key=id]` and the others are `admin-inbox-toggle`, `admin-inbox-select`, `admin-inbox-close` inside it. Kind is required: bug and comment ids are both numbers.
- `rowKeys(): Promise<string[]>`: `inboxRows` mapped to `` `${data-value}:${data-key}` `` in DOM order.
- `commentBody`: `{ context: admin-comment-context, delete: admin-comment-delete, ban: admin-comment-ban }` (only one row is expanded at a time, so page-wide ids are unique).
- `feedbackToggle: Locator` = `admin-feedback-toggle`.
- `inboxBody(text: string): Locator` is **not** needed: 2.5 asserts body text on `admin.bug(id)` (the legacy `li` id `admin-bug` wraps head and body).
- `filter(key)` and `bug(id)` already exist.

Fixtures: none new (`admin`, `adminToken`, `api`, `user`, `catalog`).

## Ambiguities (app vs requirement)

1. **Defaults remove the param.** ADM-010 says a click sets `?tab=` and the period buttons set `?days=`. Clicking Огляд deletes `tab`, clicking 30 deletes `days` (`Admin.tsx` `onTab`, `onDays`). The refetch for 30 still goes out as `?days=30`. Scenarios 1.2 and 1.3 assert the app's behaviour.
2. **A tab click pushes history, a period or chip click replaces it** (`setParam(..., true)`). Back returns to the previous tab. Not in the requirement: see Ideas.
3. **Chip counts follow the status, not the search.** ADM-011 does not say which; test-ids says "count in the current status" and the app agrees.
4. **Chip counts are counts of loaded rows, not database totals.** `GET /admin/bug-reports` and `/admin/feedback` return at most 200 items and comments are paginated; on the shared DB the Баги chip read exactly 200. With more than 200 bugs the owner sees a capped number. Possibly a product bug; 2.3 does not depend on it.
5. **The status is not in the URL** (`useState`), unlike `tab`, `days`, `type`: a reload resets it to Відкриті. Not contrary to the requirement.
6. **Comments have no closed state**: they show under Відкриті and Усі and never under Закриті (the page fetches only live comments).
7. **A ticked row hidden by the search is not closed** and the selection is cleared by «Закрити вибрані». The requirement says "closes the ticked"; the app closes ticked **and shown**. 2.8 asserts the app's behaviour.
8. **The armed confirm does not time out or disarm** (still `confirm` after more than 4 s and after other actions in the row). The requirement only asks for the second click.
9. The inbox has a fifth chip, Питання (`asked`), not listed in ADM-011; its rows are covered by PLAN-12.

## API tests

None required: every claim of ADM-010/011 is about what the owner sees, and neither id names a server rejection.

## Ideas (beyond the requirements, the user decides)

- Back after a tab click returns to the previous tab; a period click adds no history entry.
- `?type=feedback` deep link opens with that chip active; switching tabs drops `type`.
- The ✓ in a row (`admin-inbox-close`) closes one bug or feedback (worked in the walk).
- `admin-inbox-select-all` ticks only the closable rows of the current search.
- «Показати ще» (`admin-inbox-more-rows`, 100-row cap) and «Показати ще коментарі» (`admin-inbox-more`).
- API negatives for the ban: non-admin 403, unknown comment 404, banning an admin 400 `cannot_ban_admin`; a banned user's `POST /comments` 403 `chat_banned`. From source, not probed.
- Unban from the Бани tab.

## Test Scenarios

### 1. 1. Admin tabs and period (ADM-07)

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 ?tab= opens that tab; no tab and an unknown tab open Огляд @REQ-ADM-07

**File:** `tests/e2e/admin-tabs.spec.ts`

**Steps:**

1. Fresh owner page (`admin` fixture). `admin.open()` without a query. - expect: `admin.panel` has `data-key` = `overview` - expect: `admin.tab('overview')` has `data-state` = `active` and `aria-current` = `page`
2. For each key of `overview`, `courses`, `analytics`, `inbox`, `content`, `bans` (order from the walk): `admin.open('?tab=' + key)`. - expect: `admin.panel` has `data-key` = key - expect: `admin.tab(key)` has `data-state` = `active`
3. `admin.open('?tab=nope')`. - expect: `admin.panel` has `data-key` = `overview` - expect: Mutant: `apps/web/src/views/Admin.tsx` `parseTab`: `?? 'overview'` → `?? 'inbox'`.

#### 1.2. 1.2 A tab click sets ?tab= and a reload keeps the tab; Огляд clears it @REQ-ADM-07

**File:** `tests/e2e/admin-tabs.spec.ts`

**Steps:**

1. `admin.open()`, click `admin.tab('content')`. - expect: URL search param `tab` = `content` - expect: `admin.panel` has `data-key` = `content`
2. Reload the page. - expect: URL search param `tab` = `content` - expect: `admin.panel` has `data-key` = `content` - expect: `admin.tab('content')` has `data-state` = `active`
3. Click `admin.tab('overview')`. - expect: URL has no `tab` param (the default is expressed by absence) - expect: `admin.panel` has `data-key` = `overview` - expect: Mutant: `apps/web/src/views/Admin.tsx` `onTab`: `tab === 'overview' ? null : tab` → `null`.

#### 1.3. 1.3 Period buttons set ?days= and refetch the stats @REQ-ADM-07

**File:** `tests/e2e/admin-tabs.spec.ts`

**Steps:**

1. `admin.open('?tab=courses')`. - expect: `admin.period(30)` has `data-state` = `active` and `aria-pressed` = `true`
2. Start `admin.statsRequest(7)`, click `admin.period(7)`, await the request. - expect: A GET `/api/admin/stats?days=7` was sent - expect: URL has `days=7` and still has `tab=courses` - expect: `admin.period(7)` is `active`, `admin.period(30)` is `idle`
3. Start `admin.statsRequest(90)`, click `admin.period(90)`, await the request. - expect: A GET `/api/admin/stats?days=90` was sent - expect: URL has `days=90` - expect: `admin.period(90)` is `active`
4. Start `admin.statsRequest(30)`, click `admin.period(30)`, await the request. - expect: A GET `/api/admin/stats?days=30` was sent - expect: URL has no `days` param and still has `tab=courses` - expect: Mutant: `apps/web/src/views/Admin.tsx` `queryFn: () => api.adminStats(days)` → `api.adminStats(30)`.

#### 1.4. 1.4 ?days= opens with that period; an unsupported value falls back to 30 @REQ-ADM-07

**File:** `tests/e2e/admin-tabs.spec.ts`

**Steps:**

1. Start `admin.statsRequest(90)`, `admin.open('?days=90')`, await the request. - expect: A GET `/api/admin/stats?days=90` was sent - expect: `admin.period(90)` has `data-state` = `active`
2. Start `admin.statsRequest(30)`, `admin.open('?days=14')`, await the request. - expect: A GET `/api/admin/stats?days=30` was sent - expect: `admin.period(30)` has `data-state` = `active` - expect: Mutant: `apps/web/src/views/Admin.tsx` `parseDays`: `?? 30` → `?? 7`.

#### 1.5. 1.5 On a phone a select replaces the period buttons @REQ-ADM-07

**File:** `tests/e2e/admin-tabs.spec.ts`

**Steps:**

1. In a describe with `test.use({ device: 'phone', viewport: { width: 390, height: 844 } })`: `admin.open()`. - expect: `admin.periodSelect` is visible with value `30` - expect: `admin.periodButtons` has count 3 and each is hidden
2. Start `admin.statsRequest(7)`, select `7` in `admin.periodSelect`, await the request. - expect: A GET `/api/admin/stats?days=7` was sent - expect: URL has `days=7` - expect: `admin.periodSelect` has value `7` - expect: Mutant: `apps/web/src/views/Admin.tsx` select `onChange={(e) => onDays(Number(e.target.value) as AdminPeriod)}` → `onChange={() => {}}`.

#### 1.6. 1.6 On a phone the tabs scroll sideways inside their strip @REQ-ADM-07

**File:** `tests/e2e/admin-tabs.spec.ts`

**Steps:**

1. In the same phone describe: `admin.open()`, read `admin.tabStrip()`. - expect: `scrollWidth` > `clientWidth` (552 vs 382 in the walk) - expect: `scrollLeft` = 0 - expect: `pageWidth` <= `viewportWidth` (the page itself does not overflow)
2. Click `admin.tab('bans')` (Playwright scrolls it into view), read `admin.tabStrip()` again. - expect: `admin.panel` has `data-key` = `bans` - expect: `scrollLeft` > 0 (170 in the walk) - expect: `pageWidth` <= `viewportWidth` - expect: Mutant: `apps/web/src/styles/app-admin.css` `.adm-tabs { overflow-x: auto }` → `flex-wrap: wrap` (tabs wrap instead of scrolling).

### 2. 2. Admin inbox (ADM-08)

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2.1 Bugs, feedback and comments are one list, newest first @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. `marker = uniqueText('inbox')`. Create sequentially through `api`, in this order: bug A, feedback B, comment C (as `user`, on `catalog.questions[0]!.id`), bug D, each with the marker in its text. The order interleaves the kinds, so neither grouping by kind nor the concat order gives the answer. - expect: Four ids are returned
2. `admin.openInbox(marker)`. - expect: `admin.rowKeys()` polls to exactly [`bug:D`, `comment:C`, `feedback:B`, `bug:A`] (with the real ids) - expect: Mutant: `apps/web/src/views/admin/Inbox.tsx` `buildEntries`: `all.sort((a, b) => Date.parse(b.at) - Date.parse(a.at))` → `all`.

#### 2.2. 2.2 Each type chip shows only its kind @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. Create one marked bug, one marked feedback, one marked comment (as `user`). `admin.openInbox(marker)`. - expect: `admin.inboxRows` has count 3 - expect: `admin.filter('all')` has `data-state` = `active`
2. For `bug`, `feedback`, `comment` in turn: click `admin.filter(kind)`. - expect: URL search param `type` = kind - expect: `admin.filter(kind)` has `data-state` = `active` - expect: `admin.rowKeys()` equals exactly [`kind:<own id of that kind>`]
3. Click `admin.filter('all')`. - expect: URL has no `type` param - expect: `admin.inboxRows` has count 3 - expect: Mutant: `apps/web/src/views/admin/Inbox.tsx` `.filter((e) => type === 'all' || e.kind === type)` → `.filter(() => true)`.

#### 2.3. 2.3 Chip counts are the rows of each kind in the current status @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. Create with the marker: bug open, bug closed (`api.setBugStatus(adminToken, id, 'done')`), feedback open, comment (as `user`). Call `admin.scopeInboxTo(marker)`, then `admin.openInbox(marker)`. - expect: `data-value` of `admin.filter(k)` for all, bug, feedback, comment, asked = 3, 1, 1, 1, 0
2. Select `done` in `admin.status`. - expect: `data-value` for all, bug, feedback, comment, asked = 1, 1, 0, 0, 0
3. Select `all` in `admin.status`. - expect: `data-value` for all, bug, feedback, comment, asked = 4, 2, 1, 1, 0 - expect: Mutant: `apps/web/src/views/admin/Inbox.tsx` `count`: `byStatus.filter(` → `entries.filter(`.

#### 2.4. 2.4 The status select defaults to Відкриті and narrows the list @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. Create with the marker: bug O (open), bug X closed through `api.setBugStatus(adminToken, X, 'done')`. `admin.openInbox(marker)` (does not touch the select). - expect: `admin.status` has value `open` - expect: `admin.rowKeys()` equals [`bug:O`]
2. Select `done` in `admin.status`. - expect: `admin.rowKeys()` equals [`bug:X`] - expect: `admin.row('bug', X).head` has `data-state` = `done`
3. Select `all` in `admin.status`. - expect: `admin.rowKeys()` equals [`bug:X`, `bug:O`] - expect: Mutant: `apps/web/src/views/Admin.tsx` `useState<InboxStatus>('open')` → `useState<InboxStatus>('all')`.

#### 2.5. 2.5 A row expands to its body and the actions of its kind @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. Create a bug with text `marker + '\n' + second` (`second = uniqueText('body')`; the row title shows the first line only), a marked feedback and a marked comment (as `user`). `admin.openInbox(marker)`. - expect: `admin.inboxRows` has count 3 - expect: `admin.bug(bugId)` does not contain `second` - expect: Each own row's `toggle` has `aria-expanded` = `false`
2. Click `admin.row('bug', bugId).toggle`. - expect: Its `aria-expanded` = `true` - expect: `admin.bug(bugId)` contains `second` - expect: `admin.bugToggle(bugId)` is visible
3. Click `admin.row('feedback', fbId).toggle`. - expect: `admin.feedbackToggle` is visible - expect: The bug toggle has `aria-expanded` = `false` and `admin.bugToggle(bugId)` has count 0 (one row open at a time)
4. Click `admin.row('comment', cId).toggle`. - expect: `admin.commentBody.context` is visible - expect: `admin.commentBody.delete` and `admin.commentBody.ban` are visible with `data-state` = `idle`
5. Click `admin.row('comment', cId).toggle` again. - expect: Its `aria-expanded` = `false` and `admin.commentBody.delete` has count 0 - expect: Mutant: `apps/web/src/views/admin/Inbox.tsx` `setOpenKey(openKey === key(e) ? null : key(e))` → `setOpenKey(key(e))`.

#### 2.6. 2.6 The search narrows the list by text and shows the empty note on no match @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. Create bug `marker + ' alpha'` and feedback `marker + ' bravo'`. `admin.openInbox(marker)`. - expect: `admin.rowKeys()` equals [`feedback:<id>`, `bug:<id>`]
2. Fill `admin.search` with `(marker + ' alpha').toUpperCase()`. - expect: `admin.rowKeys()` equals [`bug:<id>`] (match is case-insensitive)
3. Fill `admin.search` with `marker + ' no-such-row'`. - expect: `admin.inboxRows` has count 0 - expect: `admin.inboxEmpty` is visible - expect: Mutant: `apps/web/src/views/admin/Inbox.tsx` `matches`: `q.trim().toLowerCase()` → `q.trim()`.

#### 2.7. 2.7 The search also matches the route and the author @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. `author = uniqueText('author')` (shorten if it exceeds the display-name limit), `route = '/' + uniqueText('route')` with URL-safe characters. `api.updateDisplayName(user.token, author)`, then `api.sendBugReport(uniqueText('plain'), user.token, route)`: neither needle is in the text. - expect: The bug id is returned
2. `admin.openInbox(route)`. - expect: `admin.rowKeys()` equals [`bug:<id>`]
3. Fill `admin.search` with `author`. - expect: `admin.rowKeys()` equals [`bug:<id>`] - expect: Mutant: `apps/web/src/views/admin/Inbox.tsx` `matches`: `[entryText(e, t), entryRoute(e, t), entryAuthor(e, t)]` → `[entryText(e, t)]`.

#### 2.8. 2.8 «Закрити вибрані» closes the ticked bug and feedback that are shown, nothing else @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. Create bug `marker + ' take'`, feedback `marker + ' take'`, bug U `marker + ' take untouched'` (never ticked), bug H `marker + ' hidden'`. `admin.openInbox(marker)`. - expect: `admin.inboxRows` has count 4 - expect: `admin.closeSelected` is disabled
2. Tick `row(...).select` of the take bug, the take feedback and bug H. - expect: `admin.closeSelected` is enabled
3. Fill `admin.search` with `marker + ' take'` (bug H is now ticked but hidden), then click `admin.closeSelected`. - expect: `admin.rowKeys()` polls to exactly [`bug:U`]: the ticked bug and feedback left the Відкриті list, the unticked U stayed
4. Fill `admin.search` with `marker`, select `all` in `admin.status`. - expect: The take bug and the take feedback heads have `data-state` = `done` - expect: Bugs U and H have `data-state` = `open` - expect: Mutant: `apps/web/src/views/admin/Inbox.tsx` `const picked = closable.filter(` → filter over all open non-comment `byStatus` entries (hidden H gets closed).

#### 2.9. 2.9 Deleting a comment needs a second click @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. `cId = api.postComment(user.token, qid, marker)`. `admin.openInbox(marker)`, click `admin.row('comment', cId).toggle`. - expect: `admin.commentBody.delete` has `data-state` = `idle`
2. Click `admin.commentBody.delete` once. - expect: It has `data-state` = `confirm` - expect: `api.comments(qid)` still contains an item with text `marker` - expect: `admin.row('comment', cId).head` is visible
3. Click `admin.commentBody.delete` again. - expect: `admin.row('comment', cId).head` has count 0 - expect: `api.comments(qid)` polls to no item with text `marker` - expect: Mutant: `apps/web/src/views/admin/Inbox.tsx` `ConfirmButton`: `if (state === 'idle') return setState('confirm');` removed (the first click deletes).

#### 2.10. 2.10 Banning a comment's author needs a second click @REQ-ADM-08

**File:** `tests/e2e/admin-inbox.spec.ts`

**Steps:**

1. `cId = api.postComment(user.token, qid, marker)`. `admin.openInbox(marker)`, click `admin.row('comment', cId).toggle`. - expect: `admin.commentBody.ban` has `data-state` = `idle`
2. Click `admin.commentBody.ban` once. - expect: It has `data-state` = `confirm` - expect: `api.chatBans(adminToken)` has no entry with `email` = `user.email`
3. Click `admin.commentBody.ban` again. - expect: `admin.commentBody.ban` has `data-state` = `done` - expect: `api.chatBans(adminToken)` polls to contain an entry with `email` = `user.email` - expect: Mutant: `apps/web/src/views/admin/useInbox.ts` `onBanComment`: `await api.chatBan(Number(id));` removed.
