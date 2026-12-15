# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: smoke/app.spec.ts >> app smoke >> an unknown route redirects to the dashboard
- Location: tests/smoke/app.spec.ts:16:3

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/dash\/?$/
Received string:  "http://localhost:4273/no-such-page"
Timeout: 5000ms

Call log:
  - Expect "toHaveURL" with timeout 5000ms
    13 × locator resolved to <html lang="uk" data-season="xmas">…</html>
       - unexpected value "http://localhost:4273/no-such-page"

```

```yaml
- link "Перейти до вмісту":
  - /url: "#main-content"
- complementary "Бічна панель":
  - 'link "qa-hub: QA Interview Hub, дашборд"':
    - /url: /dash
    - text: qa-hub
  - navigation "Бічне меню":
    - link "Головна":
      - /url: /dash
    - link "Тести":
      - /url: /quiz
    - link "Картки":
      - /url: /recall
    - link "База знань":
      - /url: /kb
    - link "Курси":
      - /url: /course
    - link "Статистика":
      - /url: /stats
    - paragraph: Спільнота
    - link "Лідери":
      - /url: /leaderboard
    - link "Ігри нове":
      - /url: /games
  - button "Підтримати автора"
  - button "Допомога й відгук"
  - group "Мова":
    - button "UA" [pressed]
    - button "EN"
  - 'link "Гість: Профіль"':
    - /url: /profile
    - text: Гість
  - link "Увійти":
    - /url: /login?next=%2Fno-such-page
- banner:
  - 'button "Вигляд: тема й доступність"'
  - link "Увійти":
    - /url: /login?next=%2Fno-such-page
  - paragraph:
    - text: Гостьовий режим · прогрес лише в цьому браузері
    - link "Увійти":
      - /url: /login?next=%2Fno-such-page
    - text: ·
    - link "Створити акаунт":
      - /url: /register?next=%2Fno-such-page
- main:
  - status:
    - paragraph: $ qa-hub open
    - heading "Сторінку не знайдено" [level=1]
    - paragraph: "Такої адреси на сайті немає: можливо, посилання застаріло або в ньому одруківка."
    - link "На головну":
      - /url: /
    - link "База знань":
      - /url: /kb
    - link "Квізи":
      - /url: /quiz
- contentinfo:
  - link "qa-hub":
    - /url: /dash
  - paragraph: Платформа підготовки до співбесіди QA Engineer.
  - link "Telegram-канал":
    - /url: https://t.me/qa_interview_hub
  - link "Підтримати проєкт":
    - /url: https://send.monobank.ua/jar/539vSgwJpm
  - group "Мова":
    - button "UA" [pressed]
    - button "EN"
  - navigation "Акаунт":
    - paragraph: Акаунт
    - link "Профіль":
      - /url: /profile
    - link "Конфіденційність":
      - /url: /privacy.html
- status
```

# Test source

```ts
  1  | import { expect, test } from '../../src/fixtures';
  2  | 
  3  | test.describe('app smoke', { tag: ['@smoke', '@prod-safe', '@responsive'] }, () => {
  4  |   test(
  5  |     'the dashboard renders at the root for a guest',
  6  |     { tag: ['@REQ-PROG-06'] },
  7  |     async ({ page, dashboard, shell }) => {
  8  |       await page.goto('./');
  9  |       await expect(dashboard.root).toBeVisible();
  10 |       await expect(dashboard.title).not.toBeEmpty();
  11 |       await expect(shell.topbar).toBeVisible();
  12 |       await shell.expectLanguage('uk');
  13 |     },
  14 |   );
  15 | 
  16 |   test(
  17 |     'an unknown route redirects to the dashboard',
  18 |     { tag: ['@REQ-GEN-06'] },
  19 |     async ({ page, dashboard }) => {
  20 |       await page.goto('no-such-page');
> 21 |       await expect(page).toHaveURL(/\/dash\/?$/);
     |                          ^ Error: expect(page).toHaveURL(expected) failed
  22 |       await expect(dashboard.root).toBeVisible();
  23 |     },
  24 |   );
  25 | });
  26 | 
```