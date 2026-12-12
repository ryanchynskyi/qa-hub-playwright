# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/account.spec.ts >> AUTH-06 Remember me >> Remember me on (default): the session survives a browser restart
- Location: tests/e2e/account.spec.ts:16:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('auth-remember')
Expected: "on"
Received: "off"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" getByTestId('auth-remember') with timeout 5000ms
  - waiting for getByTestId('auth-remember')
    14 × locator resolved to <input type="checkbox" data-state="off" data-testid="auth-remember"/>
       - unexpected value "off"

```

```yaml
- checkbox "Запам’ятати мене"
```

# Test source

```ts
  1   | // spec: specs/phase2-account.md
  2   | // seed: tests/seed.spec.ts
  3   | import { expect, test } from '../../src/fixtures';
  4   | import { DEFAULT_PASSWORD, uniqueEmail } from '../../src/helpers/data';
  5   | import { googleLogin } from '../../src/helpers/google';
  6   | import { readStorage } from '../../src/helpers/storage';
  7   | import { Shell } from '../../src/components/shell';
  8   | import { AuthPage } from '../../src/pages/auth-page';
  9   | import { FakeGoogle } from '../../src/pages/fake-google-page';
  10  | import { ProfilePage } from '../../src/pages/profile-page';
  11  | 
  12  | const REFRESH_KEY = 'qa-hub-rt';
  13  | const GOOGLE_STATE_URL = /\/api\/__e2e\/google\?state=/;
  14  | 
  15  | test.describe('AUTH-06 Remember me', () => {
  16  |   test(
  17  |     'Remember me on (default): the session survives a browser restart',
  18  |     { tag: ['@REQ-AUTH-06'] },
  19  |     async ({ page, auth, shell, user, restartBrowser, device }) => {
  20  |       // 1. Open /login; check remember is on; sign in as user
  21  |       await auth.goto('login');
> 22  |       await expect(auth.remember).toHaveAttribute('data-state', 'on');
      |                                   ^ Error: expect(locator).toHaveAttribute(expected) failed
  23  |       await auth.login(user);
  24  |       await shell.expectSignedIn(user.email);
  25  |       await expect.poll(() => readStorage(page, REFRESH_KEY)).toMatch(/^[\w-]{43}$/);
  26  | 
  27  |       // 2. Read the cookies
  28  |       const cookies = await page.context().cookies();
  29  |       const refresh = cookies.find((c) => c.name === 'qa_rt');
  30  |       expect(refresh?.httpOnly).toBe(true);
  31  |       expect(refresh?.expires).toBeGreaterThan(Date.now() / 1000);
  32  | 
  33  |       // 3. Restart the browser and open /dash
  34  |       const next = await restartBrowser(page);
  35  |       await next.goto('dash');
  36  |       await new Shell(next, device).expectSignedIn(user.email);
  37  |       await expect(new Shell(next, device).accountGuest).toHaveCount(0);
  38  | 
  39  |       // 4. Reload the new page, open /profile
  40  |       await next.reload();
  41  |       await new Shell(next, device).expectSignedIn(user.email);
  42  |       const profile = new ProfilePage(next);
  43  |       await profile.goto();
  44  |       await expect(profile.card).toHaveAttribute('data-state', 'user');
  45  |     },
  46  |   );
  47  | 
  48  |   test(
  49  |     'Remember me on: with the cookie gone the kept token restores the session',
  50  |     { tag: ['@REQ-AUTH-06'] },
  51  |     async ({ page, auth, shell, user }) => {
  52  |       // 1. Sign in with remember on: the refresh token is kept in the browser
  53  |       await auth.goto('login');
  54  |       await auth.login(user);
  55  |       await shell.expectSignedIn(user.email);
  56  |       await expect.poll(() => readStorage(page, REFRESH_KEY)).toMatch(/^[\w-]{43}$/);
  57  | 
  58  |       // 2. Clear the cookies (a browser that blocks them) and reload
  59  |       await page.context().clearCookies();
  60  |       await page.reload();
  61  |       await shell.expectSignedIn(user.email);
  62  |       await expect(shell.accountGuest).toHaveCount(0);
  63  |     },
  64  |   );
  65  | 
  66  |   test(
  67  |     'Remember me off: nothing is persisted and the session ends after a restart',
  68  |     { tag: ['@REQ-AUTH-06'] },
  69  |     async ({ page, auth, shell, user, restartBrowser, device }) => {
  70  |       // 1. Open /login, untick remember, sign in as user
  71  |       await auth.goto('login');
  72  |       await auth.remember.uncheck();
  73  |       await expect(auth.remember).toHaveAttribute('data-state', 'off');
  74  |       await auth.login(user);
  75  |       await shell.expectSignedIn(user.email);
  76  | 
  77  |       // 2. Read localStorage and the cookies
  78  |       await expect.poll(() => readStorage(page, REFRESH_KEY)).toBeNull();
  79  |       const refresh = (await page.context().cookies()).find((c) => c.name === 'qa_rt');
  80  |       expect(refresh?.expires).toBe(-1);
  81  | 
  82  |       // 3. Restart the browser and open /dash
  83  |       const next = await restartBrowser(page);
  84  |       await next.goto('dash');
  85  |       const nextShell = new Shell(next, device);
  86  |       await expect(nextShell.accountGuest).toBeAttached();
  87  |       await expect(nextShell.account).toHaveCount(0);
  88  |     },
  89  |   );
  90  | });
  91  | 
  92  | test.describe('AUTH-08 Logout', () => {
  93  |   test(
  94  |     'Logout returns to an empty guest and stays signed out after reload',
  95  |     { tag: ['@REQ-AUTH-08'] },
  96  |     async ({ page, auth, api, catalog, shell, importBanner, profile, user }) => {
  97  |       // 1. Give the account progress through the API, sign in on /login. Not authedPage: an API
  98  |       // login keeps no token in localStorage, so step 4 would pass without logout clearing it.
  99  |       const { id, sectionId } = catalog.questions[0]!;
  100 |       await api.checkAnswer(id, await api.correctIndex(id), user.token);
  101 |       await api.finishQuiz(user.token, sectionId, [id]);
  102 |       await auth.goto('login');
  103 |       await auth.login(user);
  104 |       await shell.expectSignedIn(user.email);
  105 |       await expect.poll(() => readStorage(page, REFRESH_KEY)).not.toBeNull();
  106 |       await expect.poll(() => shell.totalXp()).toBeGreaterThan(0);
  107 | 
  108 |       // 2. Sign out
  109 |       await shell.logout();
  110 |       await expect(shell.account).toHaveCount(0);
  111 |       await expect(shell.xpTotal).toHaveCount(0);
  112 |       // Before any navigation: a later page load's failed refresh would drop the token anyway
  113 |       await expect.poll(() => readStorage(page, REFRESH_KEY)).toBeNull();
  114 | 
  115 |       // 3. Open /profile, then reload
  116 |       await profile.goto();
  117 |       await expect(profile.card).toHaveAttribute('data-state', 'guest');
  118 |       await expect(profile.register).toBeVisible();
  119 |       await page.reload();
  120 |       await expect(profile.card).toHaveAttribute('data-state', 'guest');
  121 |       await expect(shell.accountGuest).toBeAttached();
  122 |       await expect(shell.xpTotal).toHaveCount(0);
```