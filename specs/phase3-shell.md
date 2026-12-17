# Phase 3: shell (theme, slow start, toasts, English offer, quiet third parties, dialogs)

## Corrections by the main session

These win over the rest of the plan. Checked against the app at `330aa55b`; the clock, the held requests,
the toasts, the theme on the first frame and the English strip were run in a scratch spec and work.

- The prerequisites exist; read them first: `holdRequests(page, url)` → `release()` (src/helpers/network.ts),
  `seedGuestXp(page, xp)` (src/helpers/guest-storage.ts), `readStorage(page, key)` (src/helpers/storage.ts),
  the fixtures `boot` and `enOffer` (src/components/boot.ts, en-offer.ts; `EnOffer.KEY`), `visitor: 'fresh'`, and the
  members of `Shell`: `a11yFab`, `a11yPanel`, `a11yClose`, `a11yReset`, `themePicker`, `themeOption()`,
  `expectTheme()`, `toasts(state?)`, `railMore`, `railPop`, `railPopFirst`, `railPopLast`, `railA11y`, `donateRail`,
  `donateSheet`, `donateClose`, `donateGo`; `feedbackDialog.close` and `opener`, `bugDialog.close`, `dialog`, `opener`.
- Suites 5 and 6 are written (`tests/e2e/third-parties.spec.ts`): do not generate them. The stack now builds
  with a made-up Umami id, so each guard can fail on its own.
- The theme attribute only through `shell.expectTheme('light' | 'dark')`; `html[lang]` only through `shell.expectLanguage()`.
- Phone scenarios (3.3, 7.2) run in the desktop project in a describe of their own with
  `test.use({ viewport: { width: 390, height: 844 }, device: 'phone' })`: no `@responsive`, no `test.skip`.
- The clock, as in the scratch spec: `const start = new Date(); await page.clock.install({ time: start });
await page.clock.pauseAt(new Date(start.getTime() + 1000));` before the first `goto`, then `runFor` / `fastForward`.
  The arrangement of 2.1 and 2.2 goes to one function at the top of the spec (it returns `release` and the
  recorded URLs); 2.4 can use it with another path.
- 2.2 step 4: the clock stays paused for the click, it works; end with `resume()`, `release()` and the dashboard
  root visible, so the reload is proven to recover.
- 2.3: the leaderboard asks again by itself before it gives up, so `load-error` comes after a few seconds: give
  that one assert `{ timeout: 15_000 }`. `load-error-details` has no test id on its `code`: assert only that
  the details are closed (`not.toHaveAttribute('open')`).
- 3.1 to 3.3: answer with `quiz.answerCorrectly(api)`, not "the first option": right and wrong pay differently.
  3.1 installs the clock before `quiz.goto`, pauses it after `startRun()` at `start + 60 s`.
- 3.2: after `seedGuestXp` open the quiz with `quiz.goto` (a full load); anchor: `readGuest(page)` still has 99 there.
  Also `shell.toasts('xp')` is visible beside the level toast.
- 4.1 to 4.3, 4.5, 4.6: `test.use({ locale: 'en-US', visitor: 'fresh' })` in one describe; 4.4 in another with only
  the locale. Read the key with `expect.poll(() => readStorage(page, EnOffer.KEY))`.
- 4.2 step 3 proves "answered": also assert the key is `closed` before switching back.
- 4.3: also assert the key is `closed` right after the click.
- 7.1 is two claims, so two tests: from the top bar and from the rail menu.
- 7.3, 7.4: "focus is inside" is `await expect(dialog.locator(':focus')).toHaveCount(1)`; if lint rejects the
  locator, say so and the main session adds a member.
- 7.3 step 2 and 7.4 step 2: `close.focus()` first, then assert it is focused, then press Shift+Tab.
- Where a menu closes with its entry the focus returns to the menu's button: use `bugDialog.opener`,
  `feedbackDialog.opener`, `shell.railMore`.
- Titles say the claim in English without the tag; tags go into `tag`: `{ tag: ['@REQ-GEN-05'] }`.
- 7.1 (rail menu), 7.5 and 7.6 open with Enter, not with a click: WebKit (Safari) does not focus a button on a
  mouse click, and `RailMore` / `OfferSheet` take the opener from `document.activeElement` with no fallback, so
  after a mouse click in Safari focus is lost. Question for the app owner; the keyboard path works everywhere.
- The `Mutant:` lines are for the main session, not steps.

## Application Overview

App shell of QA Interview Hub (local stack, :4273). One suite per requirement: GEN-05, 08, 09, 18, NFR-06, 07, 10. Every test starts from a fresh context. Walked live on desktop (seed.spec.ts, seed-new.spec.ts) and phone (appearance sheet). App paths below are relative to $APP_DIR/apps/web/.

## Prerequisites (add to src/ before the generator runs)

**Helpers**

- `src/helpers/network.ts`: `holdRequests(page: Page, url: string | RegExp): Promise<() => Promise<void>>`. It routes `url`, keeps every matching request pending until the returned `release()`, which continues the held ones and unroutes. API paths are passed as `${env.apiURL}auth/refresh`. `breakApi({delayMs})` is not usable: its real `setTimeout` ignores `page.clock`.
- `src/helpers/guest-storage.ts`: `seedGuestXp(page: Page, totalXp: number): Promise<void>`. It edits the existing `qa-hub-guest-v1` (written on the first load): `stats.totalXp`, `stats.streak = 0`, `stats.lastActiveDate = null`. The caller reloads. This relaxes the 'never written by hand' comment: update it.

**Fixtures** (`src/fixtures/index.ts`)

- `Visitor` gets `'fresh'`: `prepareContext` writes only `umami.disabled`, not `qa-hub-lang`. Needed because the app counts any `qa-hub-*` key as a returning visitor, so with `visitor: 'new'` the English strip can never appear.

**Page objects**

- `src/components/shell.ts`:
  - `a11yPanel` = `a11y-panel`, `a11yClose` = `a11y-close`, `a11yReset` = `a11y-reset`, `themePicker` = `theme-picker`
  - `themeOption(theme: 'dark' | 'light'): Locator` = `byTestId(page, 'a11y-option', `theme:${theme}`)`
  - `railPop` = `rail-pop`; `railBughunt` = `nav-bughunt`; `railA11y` = `nav-a11y`
  - `donateRail` = `donate-rail`, `donateSheet` = `donate-offer`, `donateClose` = `donate-offer-close`, `donateGo` = `donate-offer-go`
  - `toasts(state?: 'xp' | 'level'): Locator` = `[data-testid="toast"]`, plus `[data-state="…"]` when given
- New `src/components/boot.ts` (fixture `boot`): `coldStart` = `cold-start`, `coldStartRetry` = `cold-start-retry`, `loadError` = `load-error`, `loadErrorDetails` = `load-error-details`, `loadErrorRetry` = `load-error-retry`.
- New `src/components/en-offer.ts` (fixture `enOffer`): `strip` = `en-offer`, `switch` = `en-offer-switch`, `close` = `en-offer-close`.
- `src/components/feedback-dialog.ts`: `close` = `feedback-close`.

**Skips**: the two phone-only tests (`@responsive`, skipped on tablet) and the phone toast test need entries wherever `npm run check:skips` lists allowed skips.

**Clock**: all 2 s / 4 s / 60 s waits use `page.clock`. The app's timers are `window.setTimeout` (toast 4000 ms, `lib/toasts.tsx`; prerendered-page switch, `lib/prerendered.tsx`) and `window.setInterval` + `Date.now()` (`lib/cold-start.tsx`), all faked by Playwright's clock. `install()` and `pauseAt()` were not executed during planning (the tools have no clock).

## Checklist ids

SHELL-012: GEN-08. SHELL-013a: GEN-18. SHELL-014: GEN-09. SHELL-015: GEN-08. SHELL-020: GEN-05. SHELL-022: NFR-10 rail-pop (rail widths are already asserted by `expectLayout`). SHELL-027: NFR-10 donate (skip link, guest strip, `/login` h1 and the auto-offer are not dialog-closing claims: Ideas). SHELL-028: NFR-10 appearance, desktop and phone (display settings are outside these requirements). FB-002: NFR-10 feedback. BUG-001: NFR-10 bug (Escape, × and focus return are already asserted in bug-dialog.spec.ts; only the trap is new).

## Where the app differs from the requirement

- GEN-09: only the streak, the quiz bonus and a level-up raise a toast. Plain answer XP shows inline, with no toast. A guest's toast has no XP number. On a phone inside a running quiz the streak toast is suppressed.
- GEN-05: dark is the absence of `html[data-theme]`; only light sets it.
- GEN-08: `cold-start` covers the session restore (`auth/refresh`) and, signed in, `me/progress`. Slow content requests do not show it.
- GEN-18: no difference found.

## Ambiguities / not walked

- Cold start was not seen live (the tools cannot delay a boot request). It is planned from `lib/cold-start.tsx` and `progress/ProgressProvider.tsx`.
- `load-error` and its retry were seen live on the leaderboard by stubbing `window.fetch`.
- GEN-18: the planning browser is `uk-UA` and its locale cannot be changed. The strip, Switch and ✕ were walked by setting `qa-hub-en-offer = 'new'`. A natural `en-US` first visit was not walked. A `uk-UA` first visit was seen without the strip.
- How a spec sets up a new English-browser visitor: `test.use({ locale: 'en-US', visitor: 'fresh' })`. Do not use `lang: 'en'` (it writes `qa-hub-lang`).
- GEN-18 on `/en/`: the claim is guarded twice (start state and the close-on-English effect), so only the stored key separates them.
- NFR-06: the local build has no `VITE_UMAMI_WEBSITE_ID` and no tracker code, and localhost and WebDriver each block sending on their own. The UI test proves only 'this build sends nothing'. It cannot prove the WebDriver rule on a real host; that is left to the app's `lib/analytics.test.ts`. Removing any single guard expression will survive. The first-party counter `POST /api/events` is not Umami and does count on localhost.
- NFR-07: the app's CSP (`font-src 'self'`) would block a Google Fonts request before the network, so the test needs `bypassCSP: true` to be able to fail.

## Ideas (outside the requirements)

Guest toast without the XP number (SHELL-046); signed-in toast with it; quiz-bonus toast; `more-donate` on phones returning focus to `nav-more`; the auto donate offer taking no focus; skip link; theme not shared between devices; a11y popover closing on an outside click or Tab.

## API tests

None: every requirement here is about what the user sees or what the browser sends.

## Test Scenarios

### 1. GEN-05 Theme switch

**Seed:** `tests/seed.spec.ts`

#### 1.1. @REQ-GEN-05 the appearance panel switches the theme and stores it

**File:** `tests/e2e/theme.spec.ts`

**Steps:**

1. Open `dash`, click `a11y-fab` - expect: `a11y-panel` is visible - expect: `theme-picker` has data-value `dark` - expect: `html` has no data-theme=light
2. Click `a11y-option` `theme:light` - expect: `html` has data-theme=`light` - expect: `theme-picker` has data-value `light` - expect: localStorage `qa-hub-theme-v1` is `light`
3. Click `a11y-option` `theme:dark` - expect: `html` does not have data-theme=light - expect: localStorage `qa-hub-theme-v1` is `dark` - expect: Mutant: src/lib/theme.ts, delete `localStorage.setItem(THEME_KEY, theme)`

#### 1.2. @REQ-GEN-05 after a reload the first painted frame already has the chosen theme

**File:** `tests/e2e/theme.spec.ts`

**Steps:**

1. Open `dash`, open the panel, choose `theme:light` - expect: `html` has data-theme=`light`
2. `holdRequests(page, /\/assets\/index-[^/]+\.js/)` so the app cannot run, then `page.reload({ waitUntil: 'commit' })`. Hold, do not abort: theme-init reloads the page on a failed asset - expect: `html` has data-theme=`light` while the bundle is held (only the inline head script can have set it) - expect: `sidebar` has count 0, proving the app has not started
3. Release the bundle - expect: `sidebar` is visible and `html` still has data-theme=`light` - expect: Mutant: public/theme-init.js, `=== 'light'` → `=== 'lite'`

### 2. GEN-08 Cold start and load errors

**Seed:** `tests/seed.spec.ts`

#### 2.1. @REQ-GEN-08 cold-start appears after 2 s and goes away with the answer

**File:** `tests/e2e/cold-start.spec.ts`

**Steps:**

1. `page.clock.install({ time: T })`, `page.clock.pauseAt(T + 1000)`, `recordUrls(page, 'auth/refresh')`, hold `auth/refresh`, `goto('dash')`; poll until the recorder has 1 URL - expect: The request is pending
2. `page.clock.runFor(1900)` - expect: `cold-start` has count 0
3. `page.clock.runFor(600)` - expect: `cold-start` is visible with data-state `waiting`
4. `page.clock.resume()`, release - expect: `cold-start` has count 0 and the dashboard root is visible - expect: Mutant: src/lib/cold-start.tsx, `COLD_AFTER_S = 2` → `0`

#### 2.2. @REQ-GEN-08 after 60 s the slow state offers a retry that reloads

**File:** `tests/e2e/cold-start.spec.ts`

**Steps:**

1. Same setup as above; `runFor(2500)` - expect: `cold-start` has data-state `waiting`; `cold-start-retry` has count 0
2. `page.clock.fastForward(55_000)` - expect: Still data-state `waiting`
3. `page.clock.fastForward(5_000)` - expect: data-state is `slow` - expect: `cold-start-retry` is visible - expect: Mutant: src/lib/cold-start.tsx, `SLOW_AFTER_S = 60` → `600`
4. Click `cold-start-retry` - expect: The `auth/refresh` recorder reaches 2 URLs (expect.poll), i.e. the page reloaded - expect: Mutant for this step: the button's `onClick={() => location.reload()}` → `() => {}`

#### 2.3. @REQ-GEN-08 a failed content fetch shows load-error and retry renders the view

**File:** `tests/e2e/cold-start.spec.ts`

**Steps:**

1. `restore = breakApi(page, 'leaderboard*', 500)`, `goto('leaderboard')` - expect: `load-error` is visible - expect: `load-error-details` is visible and its `code` is hidden (raw text only inside the closed details) - expect: `load-error-retry` is visible
2. `restore()`, click `load-error-retry` - expect: `load-error` has count 0 - expect: the leaderboard root (`leaderboard`) is visible - expect: Mutant: src/views/Leaderboard.tsx, `retry={() => void board.refetch()}` → `retry={() => {}}`

#### 2.4. @REQ-GEN-08 signed in, a slow progress load also shows cold-start

**File:** `tests/e2e/cold-start.spec.ts`

**Steps:**

1. `signIn(user)`, install and pause the clock as above, record and hold `me/progress`, `goto('dash')`; poll until the request is recorded - expect: The request is pending
2. `runFor(2500)` - expect: `cold-start` is visible
3. `resume()`, release - expect: `cold-start` has count 0 and the dashboard root is visible - expect: Mutant: src/progress/ProgressProvider.tsx, the last `return <StartWait />` in `if (server && loaded !== server)` → `return null`

#### 2.5. @REQ-GEN-08 signed in, a failed progress load shows load-error and retry recovers

**File:** `tests/e2e/cold-start.spec.ts`

**Steps:**

1. `signIn(user)`, `restore = breakApi(page, 'me/progress', 500)`, `goto('dash')` - expect: `load-error` is visible
2. `restore()`, click `load-error-retry` - expect: `load-error` has count 0 and the dashboard root is visible - expect: Mutant: src/progress/ProgressProvider.tsx, `retry={() => location.reload()}` → `retry={() => {}}`

### 3. GEN-09 XP and level toasts

**Seed:** `tests/seed.spec.ts`

#### 3.1. @REQ-GEN-09 the XP toast appears on a gain and leaves after about 4 s

**File:** `tests/e2e/toasts.spec.ts`

**Steps:**

1. `page.clock.install({ time: T })`; open quiz section `sql` (a topic id from the catalog), `quiz.startRun()` - expect: `toast` has count 0
2. `page.clock.pauseAt(T + 60_000)`, click the first option - expect: `toast[data-state=xp]` is visible (the day's first answer grants the streak, right or wrong)
3. `page.clock.runFor(3500)` - expect: The toast is still visible
4. `page.clock.runFor(1000)` - expect: `toast` has count 0 - expect: Mutant: src/lib/toasts.tsx, `LIFETIME_MS = 4000` → `40000`

#### 3.2. @REQ-GEN-09 a level-up shows a level toast

**File:** `tests/e2e/toasts.spec.ts`

**Steps:**

1. `goto('dash')`, wait for the dashboard root, `seedGuestXp(page, 99)` (level 2 starts at 100 XP) - expect: Guest store holds totalXp 99
2. Open quiz `sql` (full load), `quiz.startRun()` - expect: `toast` has count 0
3. Click the first option - expect: `toast[data-state=level]` is visible - expect: Mutant: src/lib/toasts.tsx, `tone: 'level'` → `tone: 'xp'`

#### 3.3. @REQ-GEN-09 on a phone a running quiz shows the level toast but no streak toast (@responsive, phone only)

**File:** `tests/e2e/toasts.spec.ts`

**Steps:**

1. Skip unless device is `phone`. `goto('dash')`, `seedGuestXp(page, 99)`, open quiz `sql`, `quiz.startRun()` - expect: The question is visible
2. Click the first option - expect: `toast[data-state=level]` is visible (both toasts are added in one pass, so this anchors the absence) - expect: `toast[data-state=xp]` has count 0 - expect: Mutant: src/lib/toasts.tsx, `streakInVerdict()` in the call → `false`

### 4. GEN-18 Available in English offer

**Seed:** `tests/seed-new.spec.ts`

#### 4.1. @REQ-GEN-18 a new English-browser guest sees the strip, it stays unanswered, nothing switches

**File:** `tests/e2e/en-offer.spec.ts`

**Steps:**

1. `test.use({ locale: 'en-US', visitor: 'fresh' })` for this and the next two tests. Open `kb/sql/<first chapter id of topic sql from the catalog>` - expect: `en-offer` is visible - expect: `html` has lang `uk` and the URL has no `/en/` - expect: localStorage `qa-hub-en-offer` is `open`
2. Reload - expect: `en-offer` is visible again - expect: `html` still has lang `uk`, URL unchanged - expect: Mutant: src/lib/en-offer.ts, delete `visit.saved === 'open' ||`

#### 4.2. @REQ-GEN-18 Switch opens the same page under /en/ and answers the offer

**File:** `tests/e2e/en-offer.spec.ts`

**Steps:**

1. Open `kb/sql/<chapter>` - expect: `en-offer-switch` is visible with href `/en/kb/sql/<chapter>`
2. Click `en-offer-switch` - expect: URL path is `/en/kb/sql/<chapter>` - expect: `html` has lang `en` - expect: `en-offer` has count 0
3. Click `lang-option` `uk` in `lang-switch-topbar` (`shell.switchLanguage('uk')`) - expect: `html` has lang `uk` - expect: `en-offer` has count 0 - expect: Mutant: src/EnOffer.tsx, delete the effect body `if (offered && lang === 'en') closeEnOffer();`

#### 4.3. @REQ-GEN-18 the cross closes the strip for good

**File:** `tests/e2e/en-offer.spec.ts`

**Steps:**

1. Open `dash` - expect: `en-offer-close` is visible
2. Click `en-offer-close` - expect: `en-offer` has count 0; `html` has lang `uk`
3. Reload and wait for the shell (`sidebar` visible) - expect: `en-offer` has count 0 - expect: Mutant: src/lib/en-offer.ts, `closeEnOffer = () => save('closed')` → `() => offer.set('closed')`

#### 4.4. @REQ-GEN-18 a returning visitor never sees the strip

**File:** `tests/e2e/en-offer.spec.ts`

**Steps:**

1. `test.use({ locale: 'en-US' })` with the default returning visitor. Open `dash` - expect: `sidebar` is visible, `html` has lang `uk` - expect: `en-offer` has count 0 - expect: Mutant: src/lib/en-offer.ts, delete the `visit.keys.some(...)` line

#### 4.5. @REQ-GEN-18 a browser that lists uk anywhere never sees the strip

**File:** `tests/e2e/en-offer.spec.ts`

**Steps:**

1. `visitor: 'fresh'`; `page.addInitScript` defines `navigator.languages` as `['en-US', 'uk']`. Open `dash` - expect: `navigator.languages` evaluates to `['en-US','uk']` - expect: `sidebar` is visible and `en-offer` has count 0 - expect: Mutant: src/lib/en-offer.ts, `visit.languages.some(` → `[visit.languages[0]!].some(`

#### 4.6. @REQ-GEN-18 an /en/ page never offers English

**File:** `tests/e2e/en-offer.spec.ts`

**Steps:**

1. `test.use({ locale: 'en-US', visitor: 'fresh' })`. Open `en/dash` - expect: `sidebar` is visible, `html` has lang `en` - expect: `en-offer` has count 0 - expect: localStorage `qa-hub-en-offer` is null - expect: Mutant: src/lib/en-offer.ts, delete `if (langFromPath(visit.pathname) === 'en') return 'none';`

### 5. NFR-06 Analytics stays silent

**Seed:** `tests/seed.spec.ts`

#### 5.1. @REQ-NFR-06 nothing is sent to Umami under WebDriver on localhost

**File:** `tests/e2e/third-parties.spec.ts`

**Steps:**

1. `page.addInitScript` removes `umami.disabled` (the fixture sets it, which would hide the other guards). `page.route(/umami\.is/, abort)`. `recordUrls(page, 'umami.is')` and `recordUrls(page, '/assets/')` - expect: Recorders armed
2. Open `dash`, wait for load, then `shell.open('quiz')` - expect: `navigator.webdriver` is true and localStorage `umami.disabled` is null - expect: The quiz root is visible
3. Read the recorders - expect: The `/assets/` list is not empty (the recorder works) - expect: The `umami.is` list is empty - expect: Mutant: src/lib/analytics.ts, delete the `if (!analyticsEnabled()) { state = 'off'; return; }` block in `initAnalytics` (see Ambiguities: single guard expressions survive)

### 6. NFR-07 No Google Fonts

**Seed:** `tests/seed.spec.ts`

#### 6.1. @REQ-NFR-07 no main page requests Google Fonts

**File:** `tests/e2e/third-parties.spec.ts`

**Steps:**

1. `test.use({ bypassCSP: true })`; `page.route(/fonts\.(googleapis|gstatic)\.com/, abort)`; `recordUrls(page, 'fonts.g')` and `recordUrls(page, '.woff2')` - expect: Recorders armed
2. For `''`, `dash`, `quiz`, `recall`, `kb`, `course`, `leaderboard`, `stats`, `en/dash`: goto, expect `#main-content` visible, await `document.fonts.ready` - expect: Every page renders
3. Read the recorders - expect: The `.woff2` list is not empty (fonts are self-hosted and seen by the recorder) - expect: The `fonts.g` list is empty - expect: Mutant: index.html, add `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">`

### 7. NFR-10 Dialogs: Escape, focus return, focus trap

**Seed:** `tests/seed.spec.ts`

#### 7.1. @REQ-NFR-10 the appearance popover closes on Escape and returns focus to its opener

**File:** `tests/e2e/dialogs.spec.ts`

**Steps:**

1. Open `dash`, click `a11y-fab` - expect: `a11y-panel` is focused
2. Press Escape - expect: `a11y-panel` has count 0; `a11y-fab` is focused - expect: Mutant: src/views/A11y.tsx, delete `target?.focus();`
3. Click `nav-rail-more`, click `nav-a11y`, press Escape - expect: `a11y-panel` has count 0; `nav-rail-more` is focused (the menu entry that opened it is gone)

#### 7.2. @REQ-NFR-10 the phone appearance sheet traps focus and returns it (@responsive, phone only)

**File:** `tests/e2e/dialogs.spec.ts`

**Steps:**

1. Skip unless device is `phone`. Open `dash`, click `a11y-fab` - expect: `a11y-panel` is visible with aria-modal `true` and is focused
2. Press Shift+Tab - expect: `a11y-reset` (the last control) is focused
3. Press Tab - expect: `a11y-close` (the first control) is focused - expect: Mutant: src/views/A11y.tsx, delete `if (compact) return sheetKeyDown(e, panel.current, closeA11yPanel);`
4. Press Escape - expect: `a11y-panel` has count 0; `a11y-fab` is focused

#### 7.3. @REQ-NFR-10 the bug dialog is modal and keeps focus inside

**File:** `tests/e2e/dialogs.spec.ts`

**Steps:**

1. Open `dash`, `bugDialog.open()` - expect: `bug-dialog` has aria-modal `true` and is focused
2. Focus `bug-close` (first control), press Shift+Tab - expect: `bug-dialog` still contains the focused element (`bugDialog.dialog.locator(':focus')` has count 1)
3. Press Tab - expect: `bug-close` is focused - expect: Mutant: src/views/BugReportDialog.tsx, delete the `onKeyDown={(e) => sheetKeyDown(...)}` prop

#### 7.4. @REQ-NFR-10 the feedback dialog traps focus, closes on Escape and returns it

**File:** `tests/e2e/dialogs.spec.ts`

**Steps:**

1. Open `dash`, `feedbackDialog.open()` - expect: `feedback-form` has aria-modal `true` and is focused
2. Focus `feedback-close`, press Shift+Tab - expect: `feedback-form` contains the focused element
3. Press Tab - expect: `feedback-close` is focused
4. Press Escape - expect: `feedback-form` has count 0; `nav-rail-more` is focused - expect: Mutant: src/views/FeedbackDialog.tsx, `return () => restoreFeedbackFocus();` → `return undefined;`

#### 7.5. @REQ-NFR-10 the donate sheet opened by hand is modal and returns focus

**File:** `tests/e2e/dialogs.spec.ts`

**Steps:**

1. Open `dash`, click `donate-rail` (never click `donate-offer-go`) - expect: `donate-offer` has data-key `manual`, aria-modal `true`, and is focused
2. Press Shift+Tab - expect: `donate-offer-go` is focused
3. Press Tab - expect: `donate-offer-close` is focused
4. Press Escape - expect: `donate-offer` has count 0; `donate-rail` is focused - expect: Mutant: src/views/OfferSheet.tsx, delete `opener.focus()` in the interactive effect's cleanup

#### 7.6. @REQ-NFR-10 rail-pop traps focus, closes on Escape and returns it

**File:** `tests/e2e/dialogs.spec.ts`

**Steps:**

1. Open `dash`, click `nav-rail-more` - expect: `rail-pop` is visible, aria-modal `true`, and focused
2. Press Shift+Tab - expect: `nav-feedback` is focused
3. Press Tab - expect: `nav-bughunt` (the first entry) is focused
4. Press Escape - expect: `rail-pop` has count 0; `nav-rail-more` is focused - expect: Mutant: src/Layout.tsx `RailMore`, `return () => opener?.focus();` → `return undefined;`
