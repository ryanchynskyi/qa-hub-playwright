# Phase 3: account block

## Application Overview

Account block: cancelled Google sign-in, providers off, profile, name, time zone, leaderboard setting, "save your progress", donate offer, retired What's New and tutorial. 24 UI scenarios (walked on the local stack, desktop and phone, 2026-12-17). Every scenario starts from a fresh state (guest, returning-visitor seed, uk) and creates its own accounts.

## Prerequisites (main session writes these in src/ before the generator runs)

- `AuthPage`: `notice` (`auth-notice`), `noticeClose` (`auth-notice-close`), `or` (`auth-or`). Existing: `google`, `error`.
- `helpers/network.ts`: `noGoogle(page: Page): Promise<void>`: `page.route(/\/auth\/providers$/)` fulfils `{ google: false }` (check the full response shape of `/auth/providers` and keep any other field).
- `helpers/network.ts`: `stubDonateHosts(context: BrowserContext): Promise<void>`: `context.route(/send\.monobank\.ua|buymeacoffee\.com/)` fulfils an empty 200.
- `helpers/storage.ts`: `writeStorage(page: Page, key: string, value: string): Promise<void>`.
- `ProfilePage`: `name` (`profile-name`), `stats` (`profile-stats`), `xp` (`profile-xp`), `streak` (`profile-streak`), `streakBest` (`profile-streak-best`), `guestNote` (`profile-guest-note`), `settings` (`profile-settings`), `created` (`profile-created`), `deleteOpen` (`profile-delete-open`), `nameOpen` (`profile-name-open`), `nameDialog` (`profile-name-dialog`), `nameInput` (`profile-name-input`), `nameSave` (`profile-name-save`), `nameCancel` (`profile-name-cancel`), `nameMessage` (`profile-name-message`), `zone` (`profile-zone`), `zoneDevice` (`profile-zone-device`), `zoneLocked` (`profile-zone-locked`), `leaderboardCard` (`profile-leaderboard-card`), `leaderboardNote` (`profile-leaderboard-note`), `leaderboardToggle` (`profile-leaderboard-toggle`); `openNameDialog(): Promise<void>` (assert `nameOpen` visible, click, assert dialog visible).
- New `components/save-prompt.ts` `SavePrompt` + fixture `savePrompt`: `quiz` (`quiz-save-prompt`), `quizGoogle` (`quiz-save-google`), `quizRegister` (`quiz-save-register`), `quizClose` (`quiz-save-close`), `box` (`save-prompt`), `google` (`save-prompt-google`), `login` (`save-prompt-login`), `register` (`save-prompt-register`), `close` (`save-prompt-close`), `guestRow` (`guest-save-row`), `guestRowRegister` (`guest-save-register`).
- `Shell`: `accountName` (`account-name`), `footerDonate` (`footer-donate`), `moreDonate` (`more-donate`), `donateDismiss` (`donate-offer-dismiss`), `whatsNew` (`nav-whats-new`), `whatsNewDot` (`nav-whats-new-dot`), `moreDot` (`nav-more-dot`), `tutorial` (`nav-tutorial`). Existing: `donateSheet`, `donateRail`, `donateClose`, `donateGo`, `moreButton`, `moreSheet`, `railMore`, `railPop`.
- `ApiClient.updateTimeZone(token: string, timeZone: string): Promise<void>` (PATCH /me, expects 200).
- Existing and enough: `api.account`, `api.progress`, `api.checkAnswer`, `api.sendFeedback`, `api.replyToFeedback`, fixtures `replyOffer`, `feedbackDialog`, `notFound`, `quiz`, `recall`, `leaderboard`, `dashboard`, `fakeGoogle`, `user`, `authedPage`, `signIn`, `serverClock`, `adminToken`.

"Finish a session" below = `quiz.gotoQuick(catalog.sections[0].id)`, `quiz.answerCorrectly(api)`, `quiz.finishRun()`. Phone-layout steps run in the desktop project with `page.setViewportSize({ width: 390, height: 844 })` (only `@responsive` tests run in project `phone`, and desktop runs every UI test).

## Ambiguities and findings

1. **App bug (AUTH-15, PROF-005).** Chromium reports a Kyiv browser as `Europe/Kiev`, while the zone list offers `Europe/Kyiv` (Profile.tsx: `browserZone` is not normalised like `zones`). Seen on a Tokyo account: «use this device's zone» made the select show `Africa/Abidjan` (the first option), yet saving stored `Europe/Kiev`. A Kyiv account in a Kyiv browser also gets the button although the zones are the same. Scenario AUTH-15 uses Asia/Tokyo as briefed, so it stays green; whether to add a red test or report the bug is the main session's call.
2. **SHELL-003 vs app.** `/whats-new` and `/tutorial` show `not-found` and keep their URL (title `whats-new · QA Interview Hub`); they do not go to `/dash`. The app matches SHELL-011 and the general rule of test-ids.md, not SHELL-003; the plan asserts what the app does (see the correction to 11.1).
3. **AUTH-17 second half** (a hidden account may turn the name on, not off) is not testable: `showOnLeaderboard=false` is 400 through the API and there is no e2e hook. `/me/account` is not mocked, per the brief.
4. **QS-004 «or all daily tasks done»** (`shouldPromptStreak(streak, allDone)`): a second branch of the same box, not in FB-11's wording. Not planned; see Ideas.
5. A Recall session ended early with `recall-finish` shows the save box but does not count for the donate offer (only rating the last card does).
6. The notice closes without changing the URL (`?error=google_cancelled` stays).
7. Not walked in the browser: anything needing a moved clock (streak box, lock end), the reply-before-donate order, the click on «Підтримати» (outside link), the account with XP, the account-never cases. They come from the app source.

## Checklist ids

AUTH-016 and AUTH-023 (Cancel half): AUTH-10. AUTH-023 success half: covered by tests/e2e/account.spec.ts. AUTH-018: AUTH-12. PROF-001/002/011: AUTH-13. PROF-003: AUTH-14. PROF-004/005: AUTH-15. API-X001: tests/api/account.spec.ts (name half through the UI in AUTH-14). PROF-006: AUTH-17 (see Ambiguity 3). QS-003: FB-10. QS-004, QS-006: FB-11. SHELL-025: FB-12. SHELL-024, SHELL-025a: FB-13. WN-001: FB-14. SHELL-003: FB-14, FB-15.

## API tests

Nothing new. `tests/api/account.spec.ts` already proves the second zone change is 429 `tz_cooldown` and `showOnLeaderboard: false` is 400; `tests/clock/time-zone.spec.ts` covers the cooldown under the server clock.

## Ideas (beyond the requirements)

- Streak box for a 1-day streak with all daily tasks done (QS-004).
- × on `leaderboard-guest-cta` closes only that place (same handler as Recall).
- A guest's first-run result note links to `/register` (QS-003).
- A rejected name save shows `profile-name-message[data-state=error]`.

## Corrections by the main session

These win over the rest of the plan. The FB row of the matrix names six requirements without a text; this block fixes
their split, in the row's order: FB-10 the quiz result's offer (QS-003), FB-11 the other save boxes (QS-004, 006), FB-12
the donate offer by itself (SHELL-025), FB-13 the donate sheet by hand and the links (SHELL-024, 025a), FB-14 What's
New is gone, FB-15 the tutorial is gone (SHELL-003).

**Names in src/ (written, use these):** `withoutGoogle(page)` (src/helpers/network.ts) for `noGoogle`; `interceptHost(page,
'monobank.ua')` (src/helpers/network.ts, also covers the popup; returns the URLs asked for) for `stubDonateHosts`; `shell.donateLater` for
`donateDismiss`; `shell.retiredEntries('whats-new' | 'tutorial')` for `whatsNew`, `whatsNewDot`, `moreDot`, `tutorial`;
`api.setTimeZone` for `updateTimeZone`; `savePrompt.box('streak' | 'recall')` and `savePrompt.close(place)` take the place;
`savePrompt.firstRunRegister`; `auth.switch`; `shell.donateScrim`; `focus.finishFirstRun(quiz)`; `seedGuestDailyDone(page)`
(src/helpers/guest-storage.ts); `writeStorage(page, key, value)` (src/helpers/storage.ts). No `leaderboardCard`: use `leaderboardNote`.

**How to prove an absence.** The app counts a finished session in `qa-hub-finished-sessions`. Before "the donate sheet has count
0" after a finished session, poll that key (`expect.poll(() => readStorage(page, …)).toBe('1')` / `'2'`), otherwise the check
can run before the app decides.

- **1.1** The texts differ from the generic failure text, and `data-key` only echoes the URL: assert them. uk
  `auth.notice` contains `Вхід через Google скасовано`, en contains `Google sign-in cancelled`. Split: one test for uk (steps 1–2), one
  for en (step 3). Mutant of uk: delete `google_cancelled` from apps/web/src/i18n/auth.tsx.
- **2.1** After step 2 go to the register form with `auth.switch` (the provider list is cached, so the first render is already
  final) instead of `goto`, then back with `auth.switch` to /login and repeat "count 0" there.
- **3.2** The date is compared with `new Date(createdAt).toLocaleDateString('uk-UA', { dateStyle: 'long', timeZone:
'Europe/Kyiv' })`.
- **4.1** Two tests: Cancel and an untouched save change nothing (steps 1–3); a new name (steps 4–5).
- **5.2** Dropped: the page only shows what `GET /me/account` says, and tests/clock/time-zone.spec.ts proves the end of the lock
  to the minute.
- **7.1** `quizClose` has no documented test id: `savePrompt.quizControls` (every link and button of the block) has count 1.
- **7.2** Wait for the providers response (`page.waitForResponse`, started before the session is finished) before the two checks of step
  1: the register link also shows while the list loads.
- **7.3** Two tests: the skipped run (guest), the account (`authedPage`).
- **7.4 (new) @REQ-FB-10** A first run's results link to the sign-up. File `tests/e2e/save-prompt.spec.ts`, its own describe with
  `test.use({ visitor: 'new' })`. `dashboard.goto()`, `focus.finishFirstRun(quiz)`. Expect `savePrompt.firstRunRegister` visible with
  `href` `/register?next=%2Fdash`, `savePrompt.quiz` count 0.
- **8.2, step 3** After × the dashboard shows neither the box nor the quiet row while the streak lasts (Dashboard.tsx picks by the
  streak, not by what is on screen). QS-006 gives the row up only "when that shows": a small app difference, reported. The test asserts
  only that the box stays closed.
- **8.3** Give the account XP first (`earnXp`, src/helpers/xp.ts): `leaderboard.goto()` needs a row on the board.
- **8.4 (new) @REQ-FB-11** All of today's tasks done bring the streak box without a streak (QS-004). Guest, `dashboard.goto()`: `guestRow`
  visible. `seedGuestDailyDone(page)`, reload: `savePrompt.box('streak')` visible, `guestRow` count 0.
- **9.4** Four tests in a loop instead of steps 2–3, each with `authedPage`: the key set to `later:` 6 days ago (no offer), `later:` 8 days
  ago (offer), `accepted:` 89 days ago (no offer), `accepted:` 91 days ago (offer). Then one test: finish a session, × on the automatic offer
  stores `later:`.
- **9.6, 9.7 (new, written by the main session) @REQ-FB-12** SHELL-025 names Recall next to the quiz: a Recall session rated to the last card
  brings the offer, and a due offer waits while a session runs.
- **10.1** `donateGo` also has `rel` `noopener noreferrer`. No link is clicked, so no interception.
- **10.2** The click opens a tab: wait for it with `page.waitForEvent('popup')` started before the click, and assert the list of
  `interceptHost` holds the jar's URL.
- **10.3** `test.use({ viewport: { width: 390, height: 844 }, device: 'phone' })` in its own describe, as
  tests/e2e/toasts.spec.ts does. Before ×: `donateScrim.click({ position: { x: 10, y: 10 } })` and the sheet is still visible
  (SHELL-024). The focus mutant is `opener.focus()` in apps/web/src/views/OfferSheet.tsx.
- **11.1, 12.1** Each is two tests: desktop (rail popover, then the URL), phone (`test.use` as in 10.3, the «Ще» sheet). Use one
  loop over `whats-new` and `tutorial`; the address is opened in both forms, `/…` and `/en/…`. The URL shows `not-found`. Three places still
  say that these two URLs land on `/dash`: SHELL-003 (docs/regression-checklist.md:36), docs/test-ids.md:1553 and the comment in
  apps/web/scripts/prerender.ts:229. The general rule is newer (app change 0485f5c5 of 2026-12-11; SHELL-011, test-ids.md:44 and :194): an
  unknown route shows `not-found` and keeps its URL. The app does that and the test asserts it. Reported.

After the review:

- **FB-12 gap, an app bug.** SHELL-025 hides the offer "while a quiz, recall or course session runs". In a course it does not: a due offer
  shows over the question on `/course/<slug>/<chapter>/test` and over the card on `/cards`, because apps/web/src/views/CourseStep.tsx never sets
  `offersPaused` (Quiz.tsx, RecallSession.tsx and PlanDay.tsx do). Reported, no test; FB-12 stays partial until the app is fixed.
- **FB-12 gap, `/auth/*`.** The return from Google is on screen only while the code is exchanged. With that request held, the cold-start
  screen replaces the whole app, so "no offer" would prove nothing there. Not tested.
- **3.2** The page clock stands a day ahead, so "created today" differs from the real date; the streak and the best streak equal the API's.
- **5.1** The lock note holds the end of the lock from `GET /me/account`, in the device's zone.
- **8.1** The Google button carries `next` too; × on the leaderboard box closes it.
- **8.3** The account also has all of today's tasks done (`finishDailyTasks`, src/helpers/daily.ts): without it the streak box would not show
  to a guest either.
- **9.2, 9.4** Next to "count 0" the stored key is checked: the app writes it together with the session counter, the sheet comes later.
- **9.3** Also the bug dialog and `/register`.
- **9.4** Also the old value `dismissed` (never again), and Escape on the automatic sheet stores `later:`.
- **10.1** `footerDonate` has `target=_blank` and `rel=noopener`.

PROF-005 in a Kyiv browser is an app bug (Ambiguity 1): reported, no red test here.

## Test Scenarios

### 1. AUTH-10 Cancelled Google sign-in

**Seed:** `tests/seed.spec.ts`

#### 1.1. Cancel on the consent screen shows a closable notice in the page's language @REQ-AUTH-10

**File:** `tests/e2e/account-signin.spec.ts`

**Steps:**

1. `auth.goto('login')`, assert `auth.google` visible, click it, then `fakeGoogle.cancel`. - expect: URL is `/login?error=google_cancelled` - expect: `auth.notice` is visible with `data-key=google_cancelled` - expect: `auth.error` has count 1 (the one inside the notice: no red block) with `data-key=google_cancelled`
2. Click `auth.noticeClose`. - expect: `auth.notice` and `auth.error` have count 0 - expect: `auth.submit` is still visible
3. Open `en/login`, click `auth.google`, then `fakeGoogle.cancel`. - expect: URL is `/en/login?error=google_cancelled` - expect: `<html lang>` is `en` - expect: `auth.notice` has `data-key=google_cancelled` and contains `Google sign-in cancelled`
4. Mutant: apps/api/src/routes/google.ts `fail(reply, 'google_cancelled', next)` on `req.query.error` → `fail(reply, 'google_cancelled', '/dash')` (the `/en` prefix is lost). - expect: Step 3 is red

### 2. AUTH-12 No Google when the provider is off

**Seed:** `tests/seed.spec.ts`

#### 2.1. Without a Google provider /login and /register offer only the email form @REQ-AUTH-12

**File:** `tests/e2e/account-signin.spec.ts`

**Steps:**

1. Control: `auth.goto('login')` without a mock. - expect: `auth.google` and `auth.or` are visible
2. `noGoogle(page)`, `auth.goto('login')`, wait for the providers response. - expect: `auth.google` and `auth.or` have count 0 - expect: `auth.email`, `auth.password`, `auth.submit` are visible
3. `auth.goto('register')`. - expect: `auth.google` and `auth.or` have count 0 - expect: `auth.name` and `auth.submit` are visible
4. `auth.goto('login')` and `auth.login(user)` (fixture account). - expect: `shell.account` is visible and contains the email
5. Mutant: apps/web/src/views/AuthPage.tsx `providers.data?.google && !inAppForm` → `!inAppForm`. - expect: Step 2 is red

### 3. AUTH-13 Profile content

**Seed:** `tests/seed.spec.ts`

#### 3.1. A guest's profile shows stats, the guest note and no settings @REQ-AUTH-13

**File:** `tests/e2e/account-profile.spec.ts`

**Steps:**

1. `profile.goto()` as a guest. - expect: `profile.card` has `data-state=guest` - expect: `profile.stats` is visible; `profile.xp`, `profile.streak`, `profile.streakBest` have `data-value=0`
2. Look at the guest note. - expect: `profile.guestNote` is visible - expect: `profile.register` is visible with `href` `/register?next=%2Fprofile`
3. Look for account-only parts. - expect: `profile.settings`, `profile.nameOpen`, `profile.deleteOpen`, `profile.created` have count 0
4. Mutant: apps/web/src/views/Profile.tsx `{info && <DeleteAccount info={info} />}` → render it for guests, or `data-testid={signedIn ? 'profile-settings' : undefined}` → `'profile-settings'`. - expect: Step 3 is red

#### 3.2. An account's profile shows its name, own XP, settings, sign-in methods and creation date @REQ-AUTH-13

**File:** `tests/e2e/account-profile.spec.ts`

**Steps:**

1. Arrange: with `user.token`, answer one question of `catalog.sections[0]` correctly (`api.checkAnswer(id, api.correctIndex(id), token)`); read `api.progress(token).stats.totalXp`. - expect: The XP is greater than 0
2. In `authedPage`, `profile.goto()`. - expect: `profile.card` has `data-state=user` - expect: `profile.name` has text `user.displayName` - expect: `profile.xp` has `data-value` = the XP from step 1
3. Look at the settings. - expect: `profile.settings`, `profile.nameOpen`, `profile.deleteOpen` are visible - expect: `profile.method('password')` has `data-state=on`, `profile.method('google')` has `data-state=off`
4. Compare the creation date with `api.account(token).createdAt`. - expect: `profile.created` contains that date formatted `uk-UA`, `dateStyle: 'long'`, Europe/Kyiv
5. Mutant: apps/web/src/views/Profile.tsx `info.createdAt` → `Date.now() - 86_400_000`, or `info.hasPassword ? 'on' : 'off'` → `'off'`. - expect: Step 3 or 4 is red

### 4. AUTH-14 Change the name

**Seed:** `tests/seed.spec.ts`

#### 4.1. A saved name updates the profile and the account row; Cancel and an untouched name change nothing @REQ-AUTH-14

**File:** `tests/e2e/account-profile.spec.ts`

**Steps:**

1. In `authedPage`, `profile.goto()`, `profile.openNameDialog()`, fill `nameInput` with another name, click `nameCancel`. - expect: `nameDialog` has count 0 - expect: `profile.name` and `shell.accountName` still show the old name; `nameMessage` has count 0
2. Open the dialog again. - expect: `nameInput` has value = the old name
3. Click `nameSave` without touching anything. - expect: `nameDialog` has count 0 - expect: `profile.name` shows the old name and `api.account(token).displayName` equals it
4. Open the dialog, fill a new unique name, click `nameSave`. - expect: `nameMessage` is visible with `data-state=ok` - expect: `profile.name` and `shell.accountName` show the new name without a reload
5. Reload. Mutant: apps/web/src/views/Profile.tsx drop `updateUser(user)` in `NameForm.submit`. - expect: `profile.name` and `shell.accountName` show the new name - expect: Under the mutant step 4 is red

### 5. AUTH-15 Time zone

**Seed:** `tests/seed.spec.ts`

#### 5.1. The device zone fills in, the first change saves and the zone is then locked @REQ-AUTH-15

**File:** `tests/e2e/account-zone.spec.ts`

**Steps:**

1. `test.use({ timezoneId: 'Asia/Tokyo' })`. In `authedPage` (account in Europe/Kyiv), `profile.goto()`, `openNameDialog()`. - expect: `zone` is enabled with value `Europe/Kyiv` - expect: `zoneDevice` is visible and contains `Asia/Tokyo`; `zoneLocked` has count 0
2. Click `zoneDevice`. - expect: `zone` has value `Asia/Tokyo` - expect: `zoneDevice` has count 0
3. Click `nameSave`. - expect: `nameMessage` has `data-state=ok` - expect: `api.account(token).timeZone` is `Asia/Tokyo`
4. Open the dialog again. - expect: `zone` is disabled with value `Asia/Tokyo` - expect: `zoneLocked` is visible; `zoneDevice` has count 0
5. Mutant: apps/web/src/views/Profile.tsx `disabled={!!info.timeZoneLockedUntil}` → `disabled={false}`, or `setZone(browserZone)` → `setZone(info.timeZone)`. - expect: Step 4 or step 2 is red

#### 5.2. After a day the zone can be changed again @REQ-AUTH-15

**File:** `tests/clock/account-zone.spec.ts`

**Steps:**

1. `api.updateTimeZone(user.token, 'Asia/Tokyo')`; then `serverClock(at = now + 25 h)`, `page.clock.setSystemTime(at)`, and only then `signIn(user)`. - expect: Sign-in succeeds
2. `profile.goto()`, `openNameDialog()`. - expect: `zone` is enabled with value `Asia/Tokyo` - expect: `zoneLocked` has count 0
3. `zone.selectOption('Europe/Warsaw')`, click `nameSave`. - expect: `nameMessage` has `data-state=ok` - expect: `api.account` with a fresh `api.login` token has `timeZone` `Europe/Warsaw`
4. Mutant: apps/api/src/routes/account.ts `timeZoneLockedUntil: lockedUntil` → the same value computed without comparing with `app.now()`. - expect: Step 2 is red

### 6. AUTH-17 Leaderboard setting

**Seed:** `tests/seed.spec.ts`

#### 6.1. A new account has no leaderboard switch, only the note @REQ-AUTH-17

**File:** `tests/e2e/account-profile.spec.ts`

**Steps:**

1. In `authedPage`, `profile.goto()`. - expect: `leaderboardCard` and `leaderboardNote` are visible, the note non-empty
2. Look for the switch. - expect: `leaderboardToggle` has count 0
3. Mutant: apps/web/src/views/Profile.tsx `{info.showOnLeaderboard ? (` → `{false ? (`. - expect: Step 2 is red

### 7. FB-10 Save offer on a guest's quiz result

**Seed:** `tests/seed.spec.ts`

#### 7.1. A guest's result offers to save the answers on record with Google, without a close button @REQ-FB-10

**File:** `tests/e2e/save-prompt.spec.ts`

**Steps:**

1. As a guest, `quiz.gotoQuick(section)`, `quiz.answerSeries(api, [true, false])`, `quiz.finishRun()`. - expect: `savePrompt.quiz` is visible with `data-value=2`
2. Look at its controls. - expect: `savePrompt.quizGoogle` is visible with `href` containing `next=%2Fdash` - expect: `quizRegister` and `quizClose` have count 0
3. Mutant: apps/web/src/views/SavePrompt.tsx `const kept = answered;` → `const kept = 1;`. - expect: Step 1 is red

#### 7.2. Without a Google provider the offer is a register link @REQ-FB-10

**File:** `tests/e2e/save-prompt.spec.ts`

**Steps:**

1. `noGoogle(page)`, then finish a session as a guest. - expect: `savePrompt.quizRegister` is visible with `href` `/register?next=%2Fdash` - expect: `savePrompt.quizGoogle` has count 0
2. Click `quizRegister`. - expect: URL is `/register?next=%2Fdash` and `auth.name` is visible
3. Mutant: apps/web/src/views/SavePrompt.tsx `const back = place === 'quiz' ? '/dash' : pathname;` → `const back = pathname;`. - expect: Step 1 is red

#### 7.3. No offer when nothing was answered, and none for an account @REQ-FB-10

**File:** `tests/e2e/save-prompt.spec.ts`

**Steps:**

1. As a guest, `quiz.gotoQuick(section)`, `quiz.skipQuestion()`, `quiz.finishRun()`. - expect: `quiz.results` is visible - expect: `savePrompt.quiz` has count 0
2. `signIn(user)` and finish a session with a correct answer. - expect: `quiz.results` is visible and `shell.account` shows the account - expect: `savePrompt.quiz` has count 0
3. Mutant: apps/web/src/views/SavePrompt.tsx `(place !== 'quiz' || answered > 0)` → `true`, or `guest && !closed` → `!closed`. - expect: Step 1 or step 2 is red

### 8. FB-11 Save box in the other places

**Seed:** `tests/seed.spec.ts`

#### 8.1. After a Recall session the box links with next, and × closes it for that place only and for good @REQ-FB-11

**File:** `tests/e2e/save-prompt.spec.ts`

**Steps:**

1. As a guest: `recall.goto()`, `startSession()`, `showAnswer()`, `rateCard(5)`, click `recall.finish`. - expect: `recall.done` and `savePrompt.box` are visible, `box` has `data-key=recall` - expect: `login` has `href` `/login?next=%2Frecall`, `register` `/register?next=%2Frecall`, `google` is visible
2. Click `savePrompt.close`. - expect: `savePrompt.box` has count 0
3. `recall.goto()` (reload) and run the same short session again. - expect: `recall.done` is visible and `savePrompt.box` has count 0
4. Open `leaderboard`. - expect: `leaderboard.guestCta` is visible (the other place still offers)
5. Mutant: apps/web/src/lib/save-prompt.ts drop `localStorage.setItem(savePromptKey(place), 'dismissed')`. - expect: Step 3 is red

#### 8.2. A 2-day streak replaces the quiet row on the dashboard with the streak box @REQ-FB-11

**File:** `tests/e2e/save-prompt.spec.ts`

**Steps:**

1. Guest, day 1: `page.clock.setFixedTime(now - 24 h)` before the first goto; `quiz.gotoQuick(section)`, `quiz.answerCorrectly(api)` (do not finish). Open `dash`. - expect: `savePrompt.guestRow` is visible, `guestRowRegister` has `href` `/register?next=%2Fdash` - expect: `savePrompt.box` has count 0 (streak 1)
2. Day 2: `page.clock.setFixedTime(now)`, `quiz.gotoQuick(section)` (a reload; the guest store stays), `quiz.answerCorrectly(api)`, open `dash`. - expect: `shell`/dashboard is shown, `savePrompt.box` is visible with `data-key=streak` - expect: `login` has `href` `/login?next=%2Fdash`, `register` `/register?next=%2Fdash` - expect: `savePrompt.guestRow` has count 0
3. Click `savePrompt.close`, then reload. - expect: `savePrompt.box` has count 0 - expect: `savePrompt.guestRow` is visible
4. Mutant: apps/web/src/lib/save-prompt.ts `STREAK_PROMPT_MIN = 2` → `1` (step 1) or `3` (step 2). - expect: Step 1 or 2 is red

#### 8.3. An account never sees the save box or the quiet row @REQ-FB-11

**File:** `tests/e2e/save-prompt.spec.ts`

**Steps:**

1. In `authedPage`, open `leaderboard`. - expect: `leaderboard.table` is visible; `leaderboard.guestCta` has count 0
2. Open `dash`. - expect: `dashboard.root` is visible; `savePrompt.guestRow` and `savePrompt.box` have count 0
3. `recall.goto()`, one rated card, click `recall.finish`. - expect: `recall.done` is visible; `savePrompt.box` has count 0
4. Mutant: apps/web/src/views/GuestSaveRow.tsx drop `if (useAuth().state.status !== 'guest') return null;`, or SavePrompt.tsx `guest && !closed` → `!closed`. - expect: Step 2 or 3 is red

### 9. FB-12 Donate offer by itself

**Seed:** `tests/seed.spec.ts`

#### 9.1. An account's first finished session brings a non-modal offer that returns until «Пізніше» @REQ-FB-12

**File:** `tests/e2e/donate.spec.ts`

**Steps:**

1. In `authedPage`, finish a session. - expect: `shell.donateSheet` is visible with `data-key=auto` and `aria-modal=false`
2. Reload `dash` without answering. - expect: `donateSheet` is visible with `data-key=auto`
3. Click `shell.donateDismiss`. - expect: `donateSheet` has count 0 - expect: `qa-hub-donate-offer` matches `^later:\d+$`
4. Reload `dash`. - expect: `dashboard.root` is visible; `donateSheet` has count 0
5. Mutant: apps/web/src/lib/donate.ts `const due = createStore(isDueRaw(readRaw()))` → `createStore(false)`. - expect: Step 2 is red

#### 9.2. A guest gets the offer only after the second finished session @REQ-FB-12

**File:** `tests/e2e/donate.spec.ts`

**Steps:**

1. As a guest, finish a session. - expect: `quiz.results` is visible; `donateSheet` has count 0
2. Finish a second session. - expect: `donateSheet` is visible with `data-key=auto`
3. Mutant: apps/web/src/lib/donate.ts `GUEST_DONATE_AFTER = 2` → `1` or `3`. - expect: Step 1 or 2 is red

#### 9.3. A due offer is hidden during a run, under an open dialog and on /login @REQ-FB-12

**File:** `tests/e2e/donate.spec.ts`

**Steps:**

1. Guest: open `dash`, `writeStorage(page, 'qa-hub-donate-offer', 'due')`, reload. - expect: Control: `donateSheet` is visible with `data-key=auto`
2. `quiz.gotoQuick(section)`. - expect: `quiz.question` is visible; `donateSheet` has count 0
3. Open `dash`, `shell.open('feedback')`. - expect: The feedback form is visible; `donateSheet` has count 0
4. Press Escape. - expect: `donateSheet` is visible again
5. `auth.goto('login')`. Mutant: apps/web/src/lib/donate.ts `!i.dialogOpen && !isQuietRoute(i.pathname)` → drop either term; apps/web/src/views/Quiz.tsx drop `offersPaused.set(true)`. - expect: `auth.submit` is visible; `donateSheet` has count 0 - expect: Each mutant turns step 2, 3 or 5 red

#### 9.4. × puts the offer off for 7 days @REQ-FB-12

**File:** `tests/e2e/donate.spec.ts`

**Steps:**

1. In `authedPage`, finish a session, click `shell.donateClose`. - expect: `donateSheet` has count 0 - expect: `qa-hub-donate-offer` matches `^later:\d+$`
2. `writeStorage` the key to `later:` + (now − 6 days), finish a session. - expect: `quiz.results` is visible; `donateSheet` has count 0
3. `writeStorage` the key to `later:` + (now − 8 days), finish a session. - expect: `donateSheet` is visible with `data-key=auto`
4. Mutant: apps/web/src/lib/donate.ts `DONATE_SNOOZE_MS = 7 * 24...` → `5 * 24...` or `9 * 24...`. - expect: Step 2 or 3 is red

#### 9.5. A due reply to feedback is offered before the donate sheet @REQ-FB-12

**File:** `tests/e2e/donate.spec.ts`

**Steps:**

1. Arrange: `user` sends feedback (`api.sendFeedback`), the owner replies (`api.replyToFeedback` with `adminToken`, as tests/e2e/feedback-reply.spec.ts does). - expect: The reply is stored
2. `signIn(user)`, open `dash`, `writeStorage` `qa-hub-donate-offer` = `due`, reload. - expect: `replyOffer.sheet` is visible - expect: `shell.donateSheet` has count 0
3. Click `replyOffer.later`. - expect: `replyOffer.sheet` has count 0 - expect: `donateSheet` is visible with `data-key=auto`
4. Mutant: apps/web/src/Layout.tsx swap the `replyDue ?` and `donateDue ?` branches. - expect: Step 2 is red

### 10. FB-13 Donate sheet by hand and links

**Seed:** `tests/seed.spec.ts`

#### 10.1. The rail row and the footer link go to the target of the page's language, and × snoozes @REQ-FB-13

**File:** `tests/e2e/donate.spec.ts`

**Steps:**

1. `stubDonateHosts(context)`. Open `dash`; assert `shell.donateRail` visible, click it. Never click a link in this test. - expect: `donateSheet` has `data-key=manual` - expect: `donateGo` has `href` `https://send.monobank.ua/jar/539vSgwJpm`, `target=_blank` - expect: `footerDonate` has the same `href`
2. Click `donateClose`. - expect: `donateSheet` has count 0 - expect: `qa-hub-donate-offer` matches `^later:\d+$`
3. Open `en/dash`, click `donateRail`. - expect: `donateGo` and `footerDonate` have `href` `https://buymeacoffee.com/ryanchynskyi`
4. Mutant: apps/web/src/lib/donate.ts swap the `uk` and `en` URLs; apps/web/src/views/DonateOffer.tsx drop `answerDonate('later')` from `dismiss`. - expect: Step 1 or 2 is red

#### 10.2. «Підтримати» stores the acceptance and nothing revives the offer @REQ-FB-13

**File:** `tests/e2e/donate.spec.ts`

**Steps:**

1. `stubDonateHosts(context)`. In `authedPage`, `dash`: click `donateRail`, assert `donateGo` visible, click it (close the popup). - expect: `donateSheet` has count 0 - expect: `qa-hub-donate-offer` matches `^accepted:\d+$`; remember it
2. Click `donateRail`, then `donateClose`. - expect: The key is unchanged
3. Finish a session. - expect: `quiz.results` is visible; `donateSheet` has count 0 - expect: The key is unchanged
4. Mutant: apps/web/src/lib/donate.ts drop the `prev !== null && 'acceptedAt' in prev` condition in `answerDonate`. - expect: Step 2 is red

#### 10.3. On a phone the «Ще» row opens the sheet and closing returns focus to «Ще» @REQ-FB-13

**File:** `tests/e2e/donate.spec.ts`

**Steps:**

1. `page.setViewportSize({ width: 390, height: 844 })`, open `dash`. - expect: `shell.moreButton` is visible; `shell.donateRail` has count 0
2. `shell.openMoreSheet()`, assert `moreDonate` visible, click it. - expect: `moreSheet` has count 0 - expect: `donateSheet` is visible with `data-key=manual`
3. Click `donateClose`. - expect: `donateSheet` has count 0 - expect: `shell.moreButton` is focused
4. Mutant: apps/web/src/Layout.tsx `donate.toggle('more')` row removed, or the focus return to `nav-more` dropped in the `more-donate` action. - expect: Step 2 or 3 is red

### 11. FB-14 What's New is gone

**Seed:** `tests/seed.spec.ts`

#### 11.1. No menu has What's New or its dots, and /whats-new is not found @REQ-FB-14

**File:** `tests/e2e/retired.spec.ts`

**Steps:**

1. Open `dash`, open the rail popover (`shell.railMore`). - expect: Control: `shell.railPop` is visible - expect: `shell.whatsNew`, `whatsNewDot`, `moreDot` have count 0
2. Set the viewport to 390x844, `shell.openMoreSheet()`. - expect: Control: `shell.moreSheet` is visible - expect: `whatsNew`, `whatsNewDot`, `moreDot` have count 0
3. Open `whats-new`. - expect: `notFound.root` is visible - expect: URL still ends with `/whats-new`
4. Mutant: apps/web/src/main.tsx add a `whats-new` route that redirects to `/dash` (or in Layout.tsx add a `nav-whats-new` link to the More sheet). - expect: Step 3 (or 2) is red

### 12. FB-15 The tutorial is gone

**Seed:** `tests/seed.spec.ts`

#### 12.1. No menu has the tutorial, and /tutorial is not found @REQ-FB-15

**File:** `tests/e2e/retired.spec.ts`

**Steps:**

1. Open `dash`, open the rail popover (`shell.railMore`). - expect: `shell.railPop` is visible; `shell.tutorial` has count 0
2. Set the viewport to 390x844, `shell.openMoreSheet()`. - expect: `shell.moreSheet` is visible; `shell.tutorial` has count 0
3. Open `tutorial`. - expect: `notFound.root` is visible - expect: URL still ends with `/tutorial`
4. Mutant: apps/web/src/main.tsx add a `tutorial` route that redirects to `/dash` (or in Layout.tsx add a `nav-tutorial` entry to `FootLinks`). - expect: Step 3 (or 1) is red
