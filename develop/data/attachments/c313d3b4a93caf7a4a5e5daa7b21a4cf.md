# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/account.spec.ts >> AUTH-06 Remember me >> Remember me off: nothing is persisted and the session ends after a restart
- Location: tests/e2e/account.spec.ts:66:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: -1
Received: 1799776598.334208
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Перейти до вмісту" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary "Бічна панель" [ref=e5]:
      - 'link "qa-hub: QA Interview Hub, дашборд" [ref=e6] [cursor=pointer]':
        - /url: /dash
        - generic [ref=e14]: qa-hub
      - navigation "Бічне меню" [ref=e15]:
        - generic [ref=e16]:
          - link "Головна" [ref=e17] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=e19] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=e21] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=e23] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=e25] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=e27] [cursor=pointer]:
            - /url: /stats
        - generic [ref=e29]:
          - paragraph [ref=e30]: Спільнота
          - link "Лідери" [ref=e31] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=e33] [cursor=pointer]:
            - /url: /games
            - generic [ref=e34]: Ігри
            - generic [ref=e35]: нове
          - button "AI скоро" [ref=e37] [cursor=pointer]
      - generic [ref=e39]:
        - button "Підтримати автора" [ref=e40] [cursor=pointer]
        - button "Допомога й відгук" [ref=e45] [cursor=pointer]
        - group "Мова" [ref=e48]:
          - button "UA" [pressed] [ref=e49] [cursor=pointer]
          - button "EN" [ref=e50] [cursor=pointer]
        - generic [ref=e51]:
          - 'link "PW Tester: Профіль" [ref=e52] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e53]: PT
            - generic [ref=e54]: PW Tester
            - generic [ref=e56]: pw-55f4e8e7@example.test
          - button "Вийти" [ref=e57] [cursor=pointer]
    - generic [ref=e60]:
      - banner [ref=e62]:
        - 'button "Вигляд: тема й доступність" [ref=e65] [cursor=pointer]'
      - main [ref=e70]:
        - generic [ref=e71]:
          - generic [ref=e72]:
            - heading "Почнімо" [level=1] [ref=e73]
            - generic [ref=e74]: Зроблено 0 з 3
          - generic [ref=e75]:
            - region [ref=e76]:
              - paragraph [ref=e77]: Три кроки до плану підготовки
              - list [ref=e78]:
                - listitem [ref=e79]:
                  - link "Пройди перший тест ~5 хв · покаже слабкі теми" [ref=e80] [cursor=pointer]:
                    - /url: /quiz?pick=1
                    - generic [aria-hidden] [ref=e81]: "1"
                    - generic [ref=e82]:
                      - generic [ref=e83]: Пройди перший тест
                      - generic [ref=e84]: ~5 хв · покаже слабкі теми
                    - generic [aria-hidden] [ref=e85]: ›
                - listitem [ref=e86]:
                  - 'link "Обери теми співбесіди 3–5 тем: SQL, API, Playwright…" [ref=e87] [cursor=pointer]':
                    - /url: /dash?focus=edit
                    - generic [aria-hidden] [ref=e88]: "2"
                    - generic [ref=e89]:
                      - generic [ref=e90]: Обери теми співбесіди
                      - generic [ref=e91]: "3–5 тем: SQL, API, Playwright…"
                    - generic [aria-hidden] [ref=e92]: ›
                - listitem [ref=e93]:
                  - link "Додай дату співбесіди Складемо план по днях" [ref=e94] [cursor=pointer]:
                    - /url: /profile/interview
                    - generic [aria-hidden] [ref=e95]: "3"
                    - generic [ref=e96]:
                      - generic [ref=e97]: Додай дату співбесіди
                      - generic [ref=e98]: Складемо план по днях
                    - generic [aria-hidden] [ref=e99]: ›
            - region [ref=e100]:
              - paragraph [ref=e101]:
                - generic [ref=e102]: Наступний крок
                - generic [ref=e103]: ~5 хв
              - paragraph [ref=e104]: Перший тест
              - paragraph [ref=e105]: Обери тему і відповідай
              - link "ПОЧАТИ" [ref=e106] [cursor=pointer]:
                - /url: /quiz?pick=1
                - text: ПОЧАТИ
                - generic [aria-hidden] [ref=e107]: →
            - generic [ref=e108]:
              - paragraph [ref=e109]: ТВІЙ ТИЖДЕНЬ
              - paragraph [ref=e118]: Готовність, точність і слабкі теми з’являться тут після першого тесту.
          - paragraph [ref=e119]:
            - text: Показуємо всі теми.
            - button "Налаштувати фокус" [ref=e120] [cursor=pointer]
      - contentinfo [ref=e121]:
        - generic [ref=e122]:
          - generic [ref=e123]:
            - link "qa-hub" [ref=e124] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e132]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e133]:
              - link "Telegram-канал" [ref=e134] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e137] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e138]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e139]:
                - button "UA" [pressed] [ref=e140] [cursor=pointer]
                - button "EN" [ref=e141] [cursor=pointer]
          - navigation "Акаунт" [ref=e142]:
            - paragraph [ref=e143]: Акаунт
            - link "Профіль" [ref=e144] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e145] [cursor=pointer]:
              - /url: /privacy.html
  - status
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
  22  |       await expect(auth.remember).toHaveAttribute('data-state', 'on');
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
> 80  |       expect(refresh?.expires).toBe(-1);
      |                                ^ Error: expect(received).toBe(expected) // Object.is equality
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
  123 |       await expect(importBanner.banner).toHaveCount(0);
  124 |     },
  125 |   );
  126 | });
  127 | 
  128 | test.describe('AUTH-09 Google sign-in and unverified account', () => {
  129 |   test(
  130 |     'Google sign-in through the fake provider creates an account and keeps the session on reload',
  131 |     { tag: ['@REQ-AUTH-09'] },
  132 |     async ({ page, auth, fakeGoogle, shell, profile, googleEmail }) => {
  133 |       // 1. Open /login, click google-signin
  134 |       await auth.goto('login');
  135 |       await auth.google.click();
  136 |       await expect(page).toHaveURL(GOOGLE_STATE_URL);
  137 | 
  138 |       // 2. Submit the fake consent form
  139 |       await fakeGoogle.submit(googleEmail, 'PW Google');
  140 |       await shell.expectSignedIn(googleEmail);
  141 |       // A reload still on /auth/google?code=… would redeem the used code again (google_state)
  142 |       await expect(page).toHaveURL(/\/dash$/);
  143 | 
  144 |       // 3. Reload, open /profile
  145 |       await page.reload();
  146 |       await shell.expectSignedIn(googleEmail);
  147 |       await profile.goto();
  148 |       await expect(profile.method('google')).toHaveAttribute('data-state', 'on');
  149 |       await expect(profile.method('password')).toHaveAttribute('data-state', 'off');
  150 |       await profile.openPasswordDialog();
  151 |       await expect(profile.currentPassword).toHaveCount(0);
  152 |     },
  153 |   );
  154 | 
  155 |   test(
  156 |     'Google sign-in with the email of an unverified password account clears its password',
  157 |     { tag: ['@REQ-AUTH-09'] },
  158 |     async ({ page, auth, fakeGoogle, shell, profile, api, user }) => {
  159 |       // The fixture cleans up with the password, which the callback drops in step 1.
  160 |       try {
  161 |         // 1. Open /login, click google-signin, submit the fake consent form with user.email
  162 |         await auth.goto('login');
  163 |         await auth.google.click();
  164 |         await fakeGoogle.submit(user.email);
  165 |         await shell.expectSignedIn(user.email);
  166 | 
  167 |         // 2. Open /profile
  168 |         await profile.goto();
  169 |         await expect(profile.method('password')).toHaveAttribute('data-state', 'off');
  170 |         await expect(profile.method('google')).toHaveAttribute('data-state', 'on');
  171 |         await profile.openPasswordDialog();
  172 |         await expect(profile.currentPassword).toHaveCount(0);
  173 |         await page.keyboard.press('Escape'); // the modal would cover the header's sign-out
  174 | 
  175 |         // 3. Sign out, sign in with the old password
  176 |         await shell.logout();
  177 |         await auth.goto('login');
  178 |         await auth.login(user);
  179 |         await auth.expectError('invalid_credentials');
  180 |       } finally {
```