# Phase 2: SQL practice (/sql, /sql/&lt;n&gt;)

## Corrections by the main session

These win over the rest of the plan. Checked against the app at `ef24a5aa`.

- Files: flat in `tests/e2e/` (there is no `tests/sql/` folder): `sql-list` (1.1, 1.2), `sql-solve`
  (1.3–1.6), `sql-errors` (1.7–1.10), `sql-engine` (1.11, 1.12), `sql-reveal` (1.13–1.15),
  `sql-storage` (1.16–1.18), `sql-phone` (1.19–1.21), each `.spec.ts`. There are 21 scenarios.
- Tags go into `tag`, never into the title: `{ tag: ['@REQ-SQL-03'] }`.
- SQL-07 is done: `tests/api/sql-check.spec.ts`. `api.sqlReveal` and `api.sqlCheck` exist; negatives
  use `api.raw`, so `sqlCheckRaw` is not needed.
- The prerequisites exist; names differ from the plan below. Page object: `src/pages/sql-page.ts`
  (fixture `sql`): `readTasks()` opens the list and returns `{ id, n }[]`, `gotoTask(n)`,
  `expectReady()`, `runQuery(sql)`, `submitAnswer(text)`, `openTab(key)`, `expectFailed()`. Network
  (`src/helpers/network.ts`): `recordUrls(page, part)`, `collectBuiltFiles(page)`,
  `removeSqlEngine(page, 'engine' | 'worker')` → `restore`. Storage (`src/helpers/sql-progress.ts`):
  `SOLVED`, `SHOWN`, `writeSqlRows`, `writeSqlStorage` (raw), `readSqlRow`.
- Seeding the storage: from the list page (`readTasks()` first), then `page.reload()` or a goto. The
  list saves nothing by itself, so no init script is needed.
- A number needs no query on a wide screen, but on a phone the answer field appears only after a
  query returned rows (`okResult` in `SqlTask.tsx`).
- `sql-back` and `sql-panel-open` are wide-screen only: step 5 of 1.3 is a desktop test of its own.
- 1.1: no wait for an idle network. With the rows on screen the recorded `.bin` list is empty; then
  `sql-open`, and `expect.poll` sees a `.bin` request. The second half proves that the recorder works.
- 1.2 is three tests: the mixed progress, every task passed, the number past the last one.
- 1.3 also runs on tablet and phone (`@responsive`): `SqlPage.openTab(key)` clicks `sql-tab` below
  1024 px and does nothing above it, so the spec has no device branch.
- 1.6: `notNumber` is not in test-ids.md, so assert only that `sql-answer-error` is visible, then that
  nothing was sent. In step 3 the anchor is `sql-hint`, checked before `sql-verdict` is absent.
- 1.7–1.9: PostgreSQL's own message is matched verbatim. Our sentence is proved by a short fragment
  copied from the walk (the `lang` fixture pins `uk`). Walk `42P01` too: the plan did not see it.
- 1.12: the app reloads the page once when the chunk is missing, so wait until
  `recordUrls(page, '/assets/engine-')` holds two requests before `sql-fail`.
- 1.15, step 3 goes to `tests/api/seo.spec.ts`, written by the main session: static pages are
  fetched with `request`, as the other checks of that file.
- 1.18 is table-driven, one test per raw value, plus the broken row and the repair as tests of
  their own.
- 1.19 and 1.20 run once, in the desktop project, with `test.use({ device: 'phone', viewport: { width:
390, height: 844 } })`: the layout depends on the width only, and a phone-only test tagged
  `@responsive` would need a `test.skip` on the other devices. Walk them with
  `generator_setup_page {project: "phone"}`.
- 1.19, step 2: the phone starts with the SQL keyboard (`sql-keys-toggle` `own`, `SqlTask.tsx`
  `ownKeys`), the toggle hides it (`system`).
- 1.20: every Senior task has gaps (`tasks.ts`: 7 and 11–14). Step 2 is one click per gap: take
  `sql-gap` count first, then pick option 1 of each gap in order.
- 1.20, step 3 is wrong: «Написати свій запит» opens the editor itself (checklist SQL-004), it does not
  copy the picks (`onMode` in `SqlTask.tsx` leaves the text alone). On a first visit the editor is empty;
  type a query there, go back to the gaps (the picks stay) and return: the typed query is still there.
- 1.19, step 3: the key under test is a column key of the table tab; its text is read from
  the key itself, not hard-coded.
- 1.10 has a lower bound too: a query of 3 seconds finishes. 1.9 also covers an unknown column (42703).
- 1.11: the reload after «Спробувати ще раз» is asserted: after a deploy the old page knows only the
  addresses of the removed files.
- Ambiguity 2: «asks nothing» means no confirmation dialog; the request stays asserted. Ambiguities 4
  and 5: the code's behaviour is pinned, the wording is a question for the app's owner (A17).

## Application Overview

App: QA Interview Hub, uk UI, http://localhost:4273. Block SQL-01..SQL-07 (issue #78, section 4). A guest is enough: progress lives in localStorage `qa-hub-sql-v1`, only `POST /api/sql/check` touches the server. A real PostgreSQL (PGlite) runs in the browser.

Walked live (desktop 1280 wide, guest): list, task 1/2/3, wrong and right answer, hint rows, reveal, next, error sentences (INSERT, two statements, typo, 5 s timeout and the base afterwards), broken storage, unknown task, `/sql/check` probes. NOT walked: the phone layout (SQL-06): the planner tool set had no `browser_resize`, so every phone step comes from `SqlTask.tsx` and test-ids.md and the generator must walk it. Also not walked: engine-failure injection (taken from the app's own e2e `sql.spec.ts`, lines 117-153).

## Facts found by the walk (the plan relies on them)

- Task list: no endpoint. It is a static bundle (`/assets/tasks-*.js`), the 14 titles are rendered as `sql-item` rows: `data-key` = task id (a slug such as `no-city`), `data-value` = n (the URL is `/sql/<n>`), `data-state` = new|done|shown. A test reads ids, n and the count from the rows, never hard-codes them. Tiers are three `region`s (Junior, Middle, Senior).
- `sql-continue` has `data-key` = id of the first unsolved task (kicker «ПОЧАТИ · N З M», N = its n, M = total); `sql-open` is a link to `/sql/<n>`. `sql-progress` `data-value` = tasks passed (solved or shown), two copies, use `:visible`.
- The engine starts when a task is OPENED (the `sql-load` strip shows at once; `sql-run` is `data-state=off` and disabled until `ready`), not at the first query. First visit ~ several seconds to tens, later visits are fast (Cache Storage).
- The answer form (`sql-answer-block`) is on the screen before any query is run, and `POST /sql/check` works without a run. Scenarios that only test the answer need no engine run (but still wait for nothing: the form is usable at once).
- `POST /api/sql/check` (probed): body `{taskId, lang: 'uk'|'en', answer: string}` or `{taskId, lang, reveal: true}`. `answer` MUST be a string (a JSON number gives 400 bad_request). Right: `{result:'correct', answer, solution, explanation, mistakes:[{answer,label}]}`; wrong: `{result:'wrong', note|null, hint, show:{label, sql}}` (a known mistake number gives a `note`, an unknown number `note:null`); reveal: `{result:'revealed', answer, solution, explanation, mistakes}`. Number formats `'12'`, `'12,0'`, `' 12 '`, `'1 2'`, `'12.0'` all count as 12. 400: `answer: ''` (`bad_request`, "answer: Too small"), `answer: 'abc'` (`invalid_answer`, "Answer is not a number"), missing answer and reveal, `lang: 'xx'`, `reveal: false`, `reveal: true` together with `answer`, malformed JSON. 404 `{error:'not_found', message:'Unknown task'}` for an unknown taskId. `lang: 'en'` returns English explanation and labels.
- Draft is saved 400 ms after typing and on `pagehide`; the row in storage: `{attempts, started, solvedAt?, shownAt?, draft?, gaps?, mode?}`. «Passed» = `solvedAt` or `shownAt`. `parseSqlProgress` drops a row whose `attempts` is not a count, keeps other rows, returns empty for non-JSON, non-object or no `tasks`.
- `nextSqlTask(n)` = the first task with number GREATER than n that is not passed; none → the list `/sql` (even if an earlier task is unsolved). `firstSqlTask` = the first unpassed task, or the first task when all are passed.
- Unknown task number (`/sql/<count+1>`) redirects to `/sql`.
- Error codes: write → `sql-error-text[data-key=25006]`, two statements → `42601` (message "cannot insert multiple commands into a prepared statement"), typo `SELEC 1` → `42601` with `.sq-bad` = `SELEC` in the editor underline and the PostgreSQL line `syntax error at or near "SELEC"`. A 5 s timeout shows `sql-error` («Запит зупинено через 5 секунд», «База вже працює знову») WITHOUT `sql-error-text` (no PostgreSQL message), the editor keeps the query, `sql-run` is `ready` again.
- Engine files: chunk `/assets/engine-*.js`, worker `/assets/worker-*.js`. A missing chunk makes the app reload the page once (`reloadForNewBuild`) and then show `sql-fail`; a 404 on the worker gives `sql-fail`, and `sql-retry` then reloads the page (draft kept).

## Prerequisites (the main session adds them; the generator must not work around them)

ApiClient (`src/api/client.ts`, zod schemas in `src/api/schemas.ts`):

1. `sqlReveal(taskId, lang = 'uk')` -> `{result:'revealed', answer: number, solution: string, explanation: string, mistakes: {answer:number,label:string}[]}`. The right query (`solution`), the right number (`answer`) and a known mistake (`mistakes[0].answer`) come from here.
2. `sqlCheck(taskId, answer: string, lang = 'uk')` -> wrong | correct union (API tests and arranging a state). `sqlCheckRaw(body)` returning `APIResponse` for the 400/404 negatives (SQL-07).
   Helpers:
3. `src/helpers/network.ts`: `breakEngine(page, part: 'chunk' | 'worker', fault: 'abort' | 404)` -> `restore()`: routes `**/assets/engine-*.js` / `**/assets/worker-*.js` on the page (route stays across the one automatic reload). `breakApi(page, 'sql/check', 'abort')` already exists and covers a failed check/reveal.
4. `src/helpers/network.ts`: `recordRequests(page, urlPart)` -> array of URLs (for "no `.bin` request", plain listener, nothing mocked); `recordApiRequests(page, 'sql/check')` exists for "no request sent".
5. `src/helpers/network.ts`: `collectBuiltBodies(page)` -> array of response bodies with content-type javascript or html (a listener, like the app's e2e), to prove no solution reaches the browser.
6. `src/helpers/guest-storage.ts` (or `storage.ts`): `seedSqlProgress(page, rows: Record<taskId, {solvedAt?, shownAt?, attempts?, draft?, mode?, gaps?}>)` with `addInitScript` writing `qa-hub-sql-v1` (`attempts` defaults to 1), and `seedRawSqlStorage(page, raw: string)`. `readStorage` exists for reading.
   Page object `src/pages/sql-page.ts`, class `SqlPage` (style of RecallPage, `byTestId(page, id, key)` for keyed ids):

- list: `list` (sql-list), `continueCard` (sql-continue), `open` (sql-open), `progress` (sql-progress, `.filter({visible:true})`), `items` (sql-item), `item(taskId)` (keyed), `leave` (sql-leave), `tier(name: 'Junior'|'Middle'|'Senior')` (region by accessible name, returns its items).
- task: `task` (sql-task), `editor`, `run`, `clear`, `load` (sql-load), `fail`, `retry`, `result` (sql-result), `error`, `errorText` (sql-error-text), `badWord` (`.sq-bad` inside error; a CSS selector, kept inside the page object where lint allows it), `emptyNote` (sql-empty), `answer`, `check`, `answerError`, `verdict`, `hint`, `show`, `showResult`, `reveal`, `rightAnswer`, `solution`, `mistakes`, `kb`, `next`, `back`, `panelOpen`, `schemaTable(name)`.
- phone: `tab(key)`, `write`, `fix`, `keysToggle`, `keyboard`, `kbTab(key)`, `key(id)`, `gaps`, `gap(n)`, `gapOptions`, `gapOption(n)`, `own`, `toGaps`.
- methods: `gotoList()` (goto `sql`, expect `list` visible), `gotoTask(n)` (goto `sql/<n>`, expect `task` visible), `ids()` / `numbers()` (read `data-key` / `data-value` of all rows, in page order), `waitReady()` (expect `run` `data-state=ready`, timeout 90 s: the engine), `writeAndRun(sql)` (fill editor, `waitReady`, click run, no result expectation: callers assert the result or error themselves), `submitAnswer(text)` (fill + click check).
  The fixture `sql` is added to `src/fixtures/index.ts`. Locators missing from test-ids.md: none needed (see Ambiguities for `data-state=notNumber`).

## Ambiguities (app vs requirement, source)

1. SQL-03/brief: «the first query of a visit downloads the engine». The app starts the download when a task is opened (strip `sql-load` visible at once, `sql-run` `off`); the first query only waits. Plans use `waitReady()` after opening, not after the first run. Source: walk of /sql/1.
2. SQL-010 / SQL-04 text «Показати розв'язок asks nothing»: the app DOES send `POST /sql/check` with `{reveal:true}` (the app's e2e aborts it to prove a failed reveal keeps the button). The scenario asserts the request, because the answer comes from the server. Needs the user's decision whether the requirement text should change.
3. `sql-answer-error` carries `data-state=notNumber` for the «Введи число» case; test-ids.md lists no state for it. Scenario 12 asserts the state value and the text-free fact that no request left; if the user prefers, the state check can be dropped.
4. «Далі» goes to the next unsolved task AFTER the current number, not to the first unsolved one: with task 2 unsolved, finishing task 3 leads to 4. SQL-009 says «next unsolved task»; the code's definition is `n > current`. Scenarios 8 and 9 pin the code's behaviour.
5. The `sql-continue` kicker «ПРОДОВЖИТИ · N З 14» counts the POSITION (n) of the first unsolved task, not the number solved (task 1 solved + task 3 shown gave «2 З 14», `sql-progress` value 2 = passed). Requirement SQL-001 says «N З 14» without defining N.
6. `sql-solution` text is the `solution` field with line breaks collapsed (innerText shows `SELECT count(*) FROM customers ...`, the API has `\n`). Compare after whitespace normalisation (`toContainText` with a regex or a helper `oneLine()`).
7. SQL-004: a task with gaps cannot be found from the list or the API. Checklist says tasks 7 and 11-14 (Middle task 7, all Senior). Scenario 16 opens the first row of the Senior tier through `sql.tier('Senior')` and asserts `sql-gaps` as a positive anchor first; if the content changes the scenario goes red loudly (no branching). The generator should confirm on a phone that the Senior tier really has gaps.
8. SQL-016/CSP/entry cards and the look: out of scope, not planned.

## Ideas (not scenarios; the user decides)

- EN route `/en/sql`, `/en/sql/<n>`: same flow, English error sentences (SQL-012, not in this block's requirements).
- A result past 200 rows («Показано перші 200»), NULL in italics, a statement without a result («Запит виконано, рядків він не повертає»), a wide table scroll (SQL-005 checklist), an empty result keeps the answer field.
- Ctrl/Cmd+Enter as run; focus goes to the editor with «Повернутись до запиту»; two browser tabs keep each other's progress (the `storage` event).
- 429 on `POST /sql/check` keeps the typed number (SQL-008).
- Draft longer than 50 000 characters is cut (`MAX_DRAFT`), gaps array longer than 8 cut: unit-level in the app, not UI.

## API tests (SQL-07, the main session writes them in `tests/api/sql.api.spec.ts`; tag @REQ-SQL-07)

Task ids: take them from the UI list once (`SqlPage.ids()` in a `beforeAll` is not API; instead read the ids from `/assets/tasks-*.js`? no: use `sqlReveal` on an id the test gets from the content bundle; simplest: the API suite reads the ids through one `page` call to `/sql` rows). Cases:

1. reveal, every task of the list: 200, `result:'revealed'`, `answer` integer, non-empty `solution` and `explanation`, `mistakes` array with integer answers and non-empty labels; the answer of two different tasks need not differ.
2. correct: `sqlCheck(id, String(answer))` -> `result:'correct'`, the same `answer`/`solution` as reveal.
3. wrong, unknown number: `answer = String(answer + 1000003)` -> `result:'wrong'`, `note:null`, non-empty `hint`, `show.label` and `show.sql` non-empty. The `show.sql` is a SELECT text (starts with SELECT).
4. wrong, known mistake: `mistakes[0].answer` -> `wrong` with a non-null `note` (the app differentiates by mistake).
5. number formats of the right answer: `'12'`-like with the real answer: `' <a> '`, `'<a>,0'`, `'<a>.0'`, and with an inner space `'1 2'` style only when the answer has two digits -> all `correct`; `'abc'`, `'1e'` -> 400 `invalid_answer`.
6. 400 `bad_request`: `answer: ''`; a JSON number `answer: 12`; no `answer` and no `reveal`; `reveal: false`; `reveal: true` plus `answer`; `lang: 'xx'`; missing `taskId`; empty body; non-JSON body with content-type json.
7. 404 `not_found` "Unknown task": unknown `taskId` with answer and with reveal.
8. `lang: 'en'` returns an English `explanation` and `mistakes[].label` different from `lang: 'uk'`; `solution` and `answer` equal in both.
9. The answer of a wrong check never contains the right `answer` or `solution` (wrong body: JSON does not include `solution`/`explanation` keys).
10. No auth needed (no Authorization header) and a request with a bad Bearer token is still served (guest block).
    Which app change turns them red: the check ignores `lang`, returns `solution` on `wrong`, accepts a JSON number, returns 200 for an unknown id.

## Scenario conventions

Every UI scenario starts from a fresh context (empty localStorage), guest. «answer» and «solution» always come from `api.sqlReveal(id)` where `id = (await sql.ids())[k]` read from the list rows. `ENGINE` = `{timeout: 90_000}` for `waitReady`. Phone scenarios (15, 16) run in project `phone` and carry the tag @responsive in the title as well as their @REQ tag; desktop-only scenarios must not be tagged @responsive. Scenarios which need no engine (1-5, 8-14 without queries) never wait for it, which keeps the block fast.

## Test Scenarios

### 1. SQL practice

**Seed:** `tests/seed.spec.ts`

#### 1.1. @REQ-SQL-01 the list shows every task by level and the card opens the first one

**File:** `tests/sql/list.spec.ts`

**Steps:**

1. Open /sql as a fresh guest (sql.gotoList()). Record `recordRequests(page, '.bin')` before the goto. - expect: `sql-list` visible; `sql-item` count is at least 1 and equals the M in the kicker of `sql-continue` («ПОЧАТИ · 1 З M»); the three tier regions Junior, Middle, Senior each contain at least one row; every row has `data-state=new`; `sql-progress` (visible copy) has `data-value=0` - expect: `sql-continue` has `data-key` equal to the `data-key` of the first row (`sql.ids()[0]`)
2. Click `sql-open`. - expect: URL is `/sql/<n>` where n is the `data-value` of the first row; `sql-task` visible with `data-key` equal to the first row id and `data-state=open`
3. Go back to the list, wait for the network to be idle. - expect: the recorded `.bin` requests array is empty: the list (and the card) download no database file. Anchor: the rows are visible first, so an empty array is not 'nothing loaded yet'

#### 1.2. @REQ-SQL-01 the continue card follows the progress and the all-solved boundary goes to the first task

**File:** `tests/sql/list.spec.ts`

**Steps:**

1. Read the ids (sql.ids()) and seed progress before the visit: row 0 solved (`solvedAt`), row 2 shown (`shownAt`), row 1 untouched. Open /sql. - expect: `item(ids[0])` `data-state=done`, `item(ids[1])` `new`, `item(ids[2])` `shown`; `sql-progress` visible `data-value=2` - expect: `sql-continue` `data-key=ids[1]`, kicker contains `2 З M`; `sql-open` href is `/sql/<n of row 1>` (not the first task and not the last touched)
2. Seed every task as solved (new context or reload after `seedSqlProgress` for all ids), open /sql. - expect: `sql-progress` `data-value` equals the row count; all rows `done`/`shown` - expect: `sql-continue` `data-key=ids[0]` and `sql-open` leads to the first task (the boundary: nothing left to continue, the first task again)
3. Open `/sql/<count+1>` (number one past the last row). - expect: URL becomes `/sql` and `sql-list` is visible; no `sql-task`

#### 1.3. @REQ-SQL-02 a query shows rows, a known mistake gives a hint with its rows, the right number opens the explanation

**File:** `tests/sql/solve.spec.ts`

**Steps:**

1. `const t = await api.sqlReveal(ids[0])`; open the task (sql.gotoTask(n)), `waitReady()`, `writeAndRun(t.solution)`. - expect: `sql-result` visible with `data-state=fresh` and a `data-value` row count of at least 1; `sql-error` absent
2. `submitAnswer(String(t.mistakes[0].answer))`. - expect: `sql-task` `data-state=wrong`; `sql-verdict` `data-state=wrong` and its text contains that number; `sql-hint` visible; `sql-reveal` visible; `sql-right-answer` count 0 (the right number is not shown yet)
3. Click `sql-show` and then `sql-show` again. - expect: first click: `sql-show` `data-state=open` and `sql-show-result` visible with at least one row; second click: `data-state=closed` and `sql-show-result` hidden
4. `submitAnswer(String(t.answer))`. - expect: `sql-task` `data-state=right`; `sql-verdict` `data-state=right` with `data-value=t.answer`; `sql-right-answer` text is `t.answer`; `sql-solution` contains the one-lined `t.solution`; the number of `sql-mistake` equals `t.mistakes.length` and the first has `data-value=t.mistakes[0].answer`; `sql-hint` count 0; `sql-kb` and `sql-next` visible
5. Click `sql-back`, then `sql-panel-open`. - expect: after `sql-back`: `sql-editor` is focused and still holds the solution text; after `sql-panel-open`: the right panel (`sql-verdict` right) is shown again

#### 1.4. @REQ-SQL-02 «Далі» leads to the next unsolved task after the current one and skips a solved one

**File:** `tests/sql/solve.spec.ts`

**Steps:**

1. Seed row 1 as solved. `api.sqlReveal(ids[0])`, open task 0, `submitAnswer(String(answer))` (no query run needed). - expect: `sql-verdict` `data-state=right`; `sql-next` visible
2. Click `sql-next`. - expect: URL is `/sql/<n of row 2>`, `sql-task` `data-key=ids[2]`: the solved row 1 is skipped

#### 1.5. @REQ-SQL-02 «Далі» after the last unsolved task leads to the list even when an earlier task is unsolved

**File:** `tests/sql/solve.spec.ts`

**Steps:**

1. Seed every row except the first and the last as solved. `api.sqlReveal(ids.at(-1)!)`, open the last task, `submitAnswer(String(answer))`. - expect: `sql-verdict` `data-state=right`
2. Click `sql-next`. - expect: URL is `/sql` and `sql-list` visible (nothing after the last task, although row 0 is unsolved: the code takes numbers above the current only) - expect: `sql-item(ids[0])` is `new`, `item(ids.at(-1))` is `done`; `sql-continue` `data-key=ids[0]`

#### 1.6. @REQ-SQL-02 text that is not a number is refused without a request and a number is checked only by the server

**File:** `tests/sql/solve.spec.ts`

**Steps:**

1. Open the first task, start `recordApiRequests(page, 'sql/check')`, `submitAnswer('abc')`. - expect: `sql-answer-error` visible with `data-state=notNumber` (see Ambiguities 3); `sql-verdict` count 0; the recorded requests array is empty
2. `submitAnswer(String(wrongNumber))` where `wrongNumber = (await api.sqlReveal(id)).answer + 1000003`. - expect: `sql-verdict` `data-state=wrong` with `Ні, не <wrongNumber>`-style text containing the number; `sql-answer-error` count 0 (the verdict replaced it); exactly one request recorded with `answer` equal to the typed number as a string
3. Fill `sql-answer` with another number without clicking check. - expect: the verdict text goes away; `sql-hint` stays visible (rule from test-ids.md)

#### 1.7. @REQ-SQL-03 a writing statement is refused in our sentence and PostgreSQL's message

**File:** `tests/sql/query-errors.spec.ts`

**Steps:**

1. Open the first task, `waitReady()`, `writeAndRun("INSERT INTO customers (name) VALUES ('x')")`. - expect: `sql-error` visible; `sql-error-text` has `data-key=25006`; its text holds a Ukrainian sentence about a read-only base AND the verbatim PostgreSQL text `cannot execute INSERT in a read-only transaction`; `sql-result` count 0
2. `writeAndRun('SELECT 1')`. - expect: `sql-result` `data-state=fresh`, `data-value=1`; `sql-error` count 0 (the base is not left broken by the refusal and nothing was inserted)

#### 1.8. @REQ-SQL-03 several statements are refused with their own sentence

**File:** `tests/sql/query-errors.spec.ts`

**Steps:**

1. Open the first task, `waitReady()`, `writeAndRun('SELECT 1; SELECT 2')`. - expect: `sql-error-text` `data-key=42601`; text contains the sentence about one query at a time AND `cannot insert multiple commands into a prepared statement`; `sql-result` count 0
2. Remove the second statement and run again (`writeAndRun('SELECT 1;')`). - expect: `sql-result` `data-value=1` (a single statement with a trailing semicolon is accepted: the boundary of the refusal)

#### 1.9. @REQ-SQL-03 a typo shows the sentence, the line and PostgreSQL's message with the wrong word underlined

**File:** `tests/sql/query-errors.spec.ts`

**Steps:**

1. Open the first task, `waitReady()`, `writeAndRun('SELEC 1')`. - expect: `sql-error-text` `data-key=42601`; text contains `syntax error at or near "SELEC"` verbatim and the query line `SELEC 1`; the element `.sq-bad` inside the error has text `SELEC`; the sentence differs from the one of the several-statements scenario (the two keys share a code, only the text proves its own sentence)
2. `writeAndRun('SELECT * FROM no_such_table')`. - expect: `sql-error-text` `data-key=42P01`, with PostgreSQL's `relation "no_such_table" does not exist`; its sentence names a wrong table or column and is not the syntax sentence

#### 1.10. @REQ-SQL-03 a query past 5 seconds is stopped, the query is kept and the base works again

**File:** `tests/sql/query-errors.spec.ts`

**Steps:**

1. Open the first task, `waitReady()`, `writeAndRun('SELECT count(DISTINCT c.id) FROM customers c, orders o, order_items i, order_items j')` (cross join, the slow query of the checklist). - expect: after at most about 10 s `sql-error` is visible with the «Запит зупинено через 5 секунд» notice and the line «База вже працює знову»; `sql-error-text` count 0 (no PostgreSQL message for a stop); `sql-result` count 0
2. Read `sql-editor` value. - expect: the slow query is still in the editor unchanged; `sql-run` `data-state=ready`
3. `writeAndRun('SELECT 1')`. - expect: `sql-result` `data-value=1`, `sql-error` count 0 (the worker restarted by itself)

#### 1.11. @REQ-SQL-03 a failed engine start offers «Спробувати ще раз» and keeps the query

**File:** `tests/sql/engine-fail.spec.ts`

**Steps:**

1. `const restore = await breakEngine(page, 'worker', 404)`, then open the first task and fill `sql-editor` with `SELECT 1`. - expect: `sql-fail` visible (timeout 90 s); `sql-retry` visible; the editor still holds `SELECT 1`; `sql-kb` (link to the article) visible; `sql-run` is not `ready`
2. `await restore()`, click `sql-retry` (the app reloads the page: wait for the load event). - expect: `sql-fail` count 0; after `waitReady()` the editor holds `SELECT 1` (the draft survived the reload)
3. Click `sql-run`. - expect: `sql-result` `data-value=1`

#### 1.12. @REQ-SQL-03 a missing engine chunk shows the same failure screen and retry recovers

**File:** `tests/sql/engine-fail.spec.ts`

**Steps:**

1. `breakEngine(page, 'chunk', 'abort')`, open the first task. - expect: `sql-fail` visible after the app's single automatic reload (the route stays); `sql-retry` visible
2. `restore()`, click `sql-retry`, `waitReady()`, `writeAndRun('SELECT 1')`. - expect: `sql-fail` count 0 and `sql-result` `data-value=1`

#### 1.13. @REQ-SQL-04 «Показати розв'язок» marks the task revealed and the list row shown

**File:** `tests/sql/reveal.spec.ts`

**Steps:**

1. `const t = await api.sqlReveal(ids[0])`. Open task 0, start `recordApiRequests(page, 'sql/check')`, `submitAnswer(String(t.answer + 1000003))` (a wrong number so `sql-reveal` appears). - expect: `sql-verdict` `data-state=wrong`, `sql-reveal` visible; `sql-solution` and `sql-right-answer` count 0
2. Click `sql-reveal`. - expect: `sql-task` `data-state=revealed`; `sql-verdict` `data-state=revealed` with `data-value=t.answer`; `sql-right-answer` text `t.answer`; `sql-solution` contains the one-lined `t.solution`; `sql-mistake` count equals `t.mistakes.length`; the recorded requests include one whose body is `{taskId: ids[0], lang: 'uk', reveal: true}` (Ambiguity 2)
3. Click `sql-leave` (×) to the list. - expect: URL `/sql`; `item(ids[0])` `data-state=shown` (not `done`); `sql-progress` visible `data-value=1`; `sql-continue` `data-key=ids[1]`

#### 1.14. @REQ-SQL-04 a failed reveal keeps its button and works on the next click

**File:** `tests/sql/reveal.spec.ts`

**Steps:**

1. Open task 0, `submitAnswer(wrong number)`, `const restore = await breakApi(page, 'sql/check', 'abort')`, click `sql-reveal`. - expect: `sql-answer-error` visible; `sql-reveal` still visible; `sql-task` `data-state=wrong` (not revealed); `sql-right-answer` count 0; `readStorage(page,'qa-hub-sql-v1')` has no `shownAt` for the task
2. `await restore()`, click `sql-reveal`. - expect: `sql-verdict` `data-state=revealed` and `sql-answer-error` count 0

#### 1.15. @REQ-SQL-04 the right number and the solution are not in the DOM or the built files before the server answers

**File:** `tests/sql/reveal.spec.ts`

**Steps:**

1. `const t = await api.sqlReveal(ids[0])`. Start `collectBuiltBodies(page)`, open `/sql` then task 0 and `waitReady()`; run `SELECT 1`. - expect: `sql-answer-block` visible (anchor: the form is there); `sql-verdict`, `sql-right-answer`, `sql-solution`, `sql-mistake` have count 0
2. Search the page HTML (`page.content()`) and every collected JS/HTML body. - expect: none contains `t.solution` (one-lined and as is) or `t.explanation`; the collected bodies array is not empty and includes the `tasks-*.js` bundle (positive anchor that the search saw the content). The bare number is NOT searched (too short to be meaningful)
3. Also `fetch` the prerendered shells `/sql/` and `/sql/<n>/` through the `api.raw` context. - expect: 200 and neither body contains `t.solution` or `t.explanation`

#### 1.16. @REQ-SQL-05 the query draft survives a reload and leaving with ×

**File:** `tests/sql/storage.spec.ts`

**Steps:**

1. Open task 0, `waitReady()`, fill `sql-editor` with `SELECT 42 AS draft_marker` (no run), wait until `readStorage(page,'qa-hub-sql-v1')` contains the text (the 400 ms debounce). - expect: storage JSON holds the text under the id of task 0 in `draft`
2. Reload the page. - expect: `sql-editor` value is `SELECT 42 AS draft_marker`
3. Fill `SELECT 43 AS second` and immediately click `sql-leave` (before 400 ms), then open the task again. - expect: URL after × is `/sql` without a confirmation dialog; the editor shows `SELECT 43 AS second` (the leave flushes the draft)
4. Click `sql-clear`, reload. - expect: `sql-editor` empty after reload (clearing is saved too)

#### 1.17. @REQ-SQL-05 progress survives a reload and is stored under qa-hub-sql-v1

**File:** `tests/sql/storage.spec.ts`

**Steps:**

1. `api.sqlReveal(ids[0])`, open task 0, `submitAnswer(String(answer))`. - expect: `sql-verdict` `data-state=right`; storage `qa-hub-sql-v1` parses and has `tasks[ids[0]].solvedAt` as a string and `attempts` 1
2. Open `/sql`. - expect: `item(ids[0])` `data-state=done`; `sql-progress` visible `data-value=1`; `sql-continue` `data-key=ids[1]`
3. Reload `/sql`. - expect: the same values (state comes from storage, not memory)

#### 1.18. @REQ-SQL-05 broken or foreign storage reads as empty and a broken row does not hide the good ones

**File:** `tests/sql/storage.spec.ts`

**Steps:**

1. For each raw value of `['{not json', '[]', '{"tasks":5}', '{"other":1}', '"text"']`: `seedRawSqlStorage(page, value)`, open `/sql`. - expect: `sql-list` visible, no error screen (`sql-status` count 0); every row `new`; `sql-progress` visible `data-value=0`; `sql-continue` `data-key=ids[0]`
2. Seed a storage with one good row (`ids[0]` solved) and one broken row (`ids[1]` with `attempts: 'x'`), open `/sql`. - expect: `item(ids[0])` `done` and `item(ids[1])` `new`; `sql-progress` `data-value=1` (the broken row is dropped, not the whole storage)
3. With `{not json` in storage open the first task and run `SELECT 1`, then read storage. - expect: the task works (`sql-result` visible); storage is now valid JSON with `started: true` on the task (the page repairs it)

#### 1.19. @REQ-SQL-06 @responsive phone: three tabs, the SQL keyboard, «Виконати» opens the result

**File:** `tests/sql/phone.spec.ts`

**Steps:**

1. Project `phone`. Open the first task (`gotoTask`) with `sql.tier('Junior')` chosen row; do not wait for the engine. - expect: `sql-tab[data-key=task]` `data-state=on`, `query` and `result` `off`; the schema `sql-schema` and the question are visible; `sql-write` visible; the page has no horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`)
2. Click `sql-write`. - expect: `sql-tab[query]` `on`; `sql-editor` visible; `sql-keys-toggle` `data-state` is one of the two states and `sql-keyboard` visible when `own` (default own keyboard on a phone: assert whichever state the walk shows and its toggle label «ABC»/«SQL» changes)
3. Click `sql-kb-tab` for a table of the task (key = a table name read from `schemaTable`), then a `sql-key`; then `sql-kb-tab[sql]` and a key. - expect: the editor text grows by the key text each time; the caret stays in the editor (`sql-editor` is focused); every `sql-key` bounding box is at least 44 px high and wide
4. `waitReady()`, type or pick a query that runs, click `sql-run`. - expect: `sql-tab[result]` `data-state=on` and `sql-result` visible; after `sql-tab[query]` and back to `result` the result is still there; the keyboard toggle «ABC» hides `sql-keyboard` and the editor stays focused

#### 1.20. @REQ-SQL-06 @responsive phone: a task with gaps, picking options, an own query and the way back

**File:** `tests/sql/phone.spec.ts`

**Steps:**

1. Project `phone`. Open the first row of `sql.tier('Senior')` (Ambiguity 7). - expect: `sql-gaps` visible (positive anchor: this is a gaps task); `sql-tab` count 0 in the gaps view; the first empty gap `sql-gap` has `data-state=open` and `sql-gap-options` is visible; `sql-run` is `data-state=off` (disabled, tells how many gaps are missing)
2. Pick the first `sql-gap-option` of each gap in turn (while the run button is `off`). - expect: each picked gap becomes `filled`, the next empty gap becomes `open`; once all are filled `sql-run` `data-state` leaves `off` (a count of gaps is not hard-coded: the loop runs while an `open` gap exists)
3. Click `sql-own`. - expect: the editor view (`sql-tab[query]` `on`, `sql-editor` visible) holds the query composed of the picks (non-empty, no `{{` left); `sql-to-gaps` visible
4. Click `sql-to-gaps`. - expect: `sql-gaps` visible again with the same picks (`sql-gap` states `filled`); storage row of the task has `mode: 'gaps'` and a `gaps` array without -1
5. Click `sql-own` once more and reload the page. - expect: the page opens in the own-query mode (`mode: 'written'` remembered in the draft): `sql-editor` visible, `sql-gaps` count 0

#### 1.21. @REQ-SQL-06 desktop never shows the gaps or the tabs and writes the query directly

**File:** `tests/sql/phone.spec.ts`

**Steps:**

1. Project `desktop` (width 1280, no @responsive tag: runs only here). Open the first row of `sql.tier('Senior')`. - expect: `sql-editor` visible at once together with the task text and `sql-schema`; `sql-gaps` count 0; `sql-tab` count 0; `sql-keys-toggle` count 0; `sql-own` count 0
