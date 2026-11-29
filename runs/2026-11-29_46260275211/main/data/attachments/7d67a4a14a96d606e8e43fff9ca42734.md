# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/course-catalog.spec.ts >> CRS-01 Catalog >> Coming-soon chips toggle, persist on reload and unmark
- Location: tests/e2e/course-catalog.spec.ts:72:3

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('course-soon')
Expected: 5
Received: 4
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByTestId('course-soon') with timeout 5000ms
  - waiting for getByTestId('course-soon')
    13 × locator resolved to 4 elements
       - unexpected value "4"

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Перейти до вмісту" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary "Бічна панель" [ref=e5]:
      - 'link "QA Interview Hub: дашборд" [ref=e6] [cursor=pointer]':
        - /url: /dash
        - generic [ref=e9]: qa-hub
      - navigation "Бічне меню" [ref=e10]:
        - generic [ref=e11]:
          - paragraph [ref=e12]: Навчання
          - link "Головна" [ref=e13] [cursor=pointer]:
            - /url: /dash
            - generic [ref=e14]: "01"
          - link "Статистика" [ref=e16] [cursor=pointer]:
            - /url: /stats
            - generic [ref=e17]: "02"
          - link "Тести" [ref=e19] [cursor=pointer]:
            - /url: /quiz
            - generic [ref=e20]: "03"
          - link "Картки" [ref=e22] [cursor=pointer]:
            - /url: /recall
            - generic [ref=e23]: "04"
          - link "База знань" [ref=e25] [cursor=pointer]:
            - /url: /kb
            - generic [ref=e26]: "05"
          - link "Курси" [ref=e28] [cursor=pointer]:
            - /url: /course
            - generic [ref=e29]: "06"
        - generic [ref=e31]:
          - paragraph [ref=e32]: Спільнота
          - link "Лідери" [ref=e33] [cursor=pointer]:
            - /url: /leaderboard
            - generic [ref=e34]: "07"
      - generic [ref=e36]:
        - link "Знайди баг" [ref=e37] [cursor=pointer]:
          - /url: /bug
        - button "Підтримати автора" [ref=e39] [cursor=pointer]
        - button "Доступність" [ref=e44] [cursor=pointer]
        - button "Повідомити про баг" [ref=e46] [cursor=pointer]
        - button "Відгук" [ref=e48] [cursor=pointer]
        - generic [ref=e50]:
          - generic [ref=e51]: Мова
          - group "Мова" [ref=e52]:
            - button "UA" [pressed] [ref=e53] [cursor=pointer]
            - button "EN" [ref=e54] [cursor=pointer]
        - generic [ref=e55]:
          - 'link "Гість: Профіль" [ref=e56] [cursor=pointer]':
            - /url: /profile
            - generic [ref=e57]: Г
            - generic [ref=e58]: Гість
          - link "Увійти" [ref=e60] [cursor=pointer]:
            - /url: /login?next=%2Fcourse
    - generic [ref=e63]:
      - banner [ref=e65]:
        - generic [ref=e66]:
          - paragraph [ref=e67]: qa-hub / Курси
          - generic [ref=e68]:
            - link "Увійти" [ref=e69] [cursor=pointer]:
              - /url: /login?next=%2Fcourse
            - button "Світла тема" [ref=e70] [cursor=pointer]
        - paragraph [ref=e74]:
          - generic [ref=e75]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e76]:
            - link "Увійти" [ref=e77] [cursor=pointer]:
              - /url: /login?next=%2Fcourse
            - text: ·
            - link "Створити акаунт" [ref=e78] [cursor=pointer]:
              - /url: /register?next=%2Fcourse
      - main [ref=e80]:
        - generic [ref=e81]:
          - generic [ref=e82]:
            - heading "Курси" [level=1] [ref=e83]
            - paragraph [ref=e84]: Теорія, практика, тест і картки в одному маршруті по розділах.
          - generic [ref=e85]:
            - link "практика · код Playwright Локатори, авто-очікування, фікстури, моки, CI і trace. Навчишся замінювати sleep на web-first перевірки й розбирати flaky-тести через trace viewer. 12 розділів · тест у кожному Почати →" [ref=e86] [cursor=pointer]:
              - /url: /course/playwright
              - generic [ref=e88]:
                - generic [ref=e89]: 01 · PLAYWRIGHT
                - generic [ref=e90]:
                  - generic [ref=e91]: "test('login', async ({ page }) => {"
                  - generic [ref=e92]: await page.goto('/login');
                  - generic [ref=e93]: await page.getByLabel('Email').fill(u);
                  - generic [ref=e94]: › await expect(page)
              - generic [ref=e96]: практика · код
              - heading "Playwright" [level=2] [ref=e98]
              - paragraph [ref=e99]: Локатори, авто-очікування, фікстури, моки, CI і trace. Навчишся замінювати sleep на web-first перевірки й розбирати flaky-тести через trace viewer.
              - generic [ref=e100]:
                - generic [ref=e101]: 12 розділів · тест у кожному
                - generic [ref=e102]: Почати →
            - link "теорія + тести API тестування HTTP, статус-коди, авторизація, контракти й чеклист. Навчишся розбирати HTTP-запит і відповідь і перевіряти API за чеклистом QA Engineer. 13 розділів · тест у кожному Почати →" [ref=e103] [cursor=pointer]:
              - /url: /course/api
              - generic [ref=e105]:
                - generic [ref=e106]: 02 · API
                - generic [ref=e107]:
                  - generic [ref=e108]: POST /login → 200
                  - generic [ref=e109]: "Authorization: Bearer eyJhbGci…"
                  - generic [ref=e110]: GET /users?page=2 → 401
                  - generic [ref=e111]: › GET /users → 200
              - generic [ref=e113]: теорія + тести
              - heading "API тестування" [level=2] [ref=e115]
              - paragraph [ref=e116]: HTTP, статус-коди, авторизація, контракти й чеклист. Навчишся розбирати HTTP-запит і відповідь і перевіряти API за чеклистом QA Engineer.
              - generic [ref=e117]:
                - generic [ref=e118]: 13 розділів · тест у кожному
                - generic [ref=e119]: Почати →
            - link "теорія + тести QA Fundamentals Принципи тестування, тест-дизайн, баг-репорти, процеси й ситуаційні питання. Навчишся будувати тест-кейси за техніками й упевнено відповідати на співбесіді з основ QA. 9 розділів · тест у кожному Почати →" [ref=e120] [cursor=pointer]:
              - /url: /course/qa-fundamentals
              - generic [ref=e122]:
                - generic [ref=e123]: 03 · QA FUNDAMENTALS
                - generic [ref=e124]:
                  - generic [ref=e125]: "BUG-142: Pay button stays disabled"
                  - generic [ref=e126]: "steps: 3 · expected ≠ actual"
                  - generic [ref=e127]: "env: Chrome 131 · staging"
                  - generic [ref=e128]: › severity ≠ priority
              - generic [ref=e130]: теорія + тести
              - heading "QA Fundamentals" [level=2] [ref=e132]
              - paragraph [ref=e133]: Принципи тестування, тест-дизайн, баг-репорти, процеси й ситуаційні питання. Навчишся будувати тест-кейси за техніками й упевнено відповідати на співбесіді з основ QA.
              - generic [ref=e134]:
                - generic [ref=e135]: 9 розділів · тест у кожному
                - generic [ref=e136]: Почати →
            - link "практика · код SQL Basics SELECT, JOIN, агрегати, підзапити, транзакції й віконні функції. Навчишся писати запити для перевірки даних і розв’язувати класичні SQL-задачі зі співбесід. 10 розділів · тест у кожному Почати →" [ref=e137] [cursor=pointer]:
              - /url: /course/sql
              - generic [ref=e139]:
                - generic [ref=e140]: 04 · SQL BASICS
                - generic [ref=e141]:
                  - generic [ref=e142]: SELECT email FROM users
                  - generic [ref=e143]: WHERE created_at > NOW() - 7
                  - generic [ref=e144]: GROUP BY email HAVING COUNT(*) > 1
                  - generic [ref=e145]: › SELECT … JOIN
              - generic [ref=e147]: практика · код
              - heading "SQL Basics" [level=2] [ref=e149]
              - paragraph [ref=e150]: SELECT, JOIN, агрегати, підзапити, транзакції й віконні функції. Навчишся писати запити для перевірки даних і розв’язувати класичні SQL-задачі зі співбесід.
              - generic [ref=e151]:
                - generic [ref=e152]: 10 розділів · тест у кожному
                - generic [ref=e153]: Почати →
            - link "теорія + тести Penetration Testing Правові межі, HTTP, розвідка, OWASP Top 10, ін’єкції й XSS. Навчишся мислити як атакувальник і описувати вразливості для команди. 11 розділів · тест у кожному Почати →" [ref=e154] [cursor=pointer]:
              - /url: /course/pentest
              - generic [ref=e156]:
                - generic [ref=e157]: 05 · PENTEST
                - generic [ref=e158]:
                  - generic [ref=e159]: $ nmap -sV 10.10.11.24
                  - generic [ref=e160]: 80/tcp open http nginx 1.24
                  - generic [ref=e161]: GET /item?id=1 → 200
                  - generic [ref=e162]: › id=1' OR 1=1 --
              - generic [ref=e164]: теорія + тести
              - heading "Penetration Testing" [level=2] [ref=e166]
              - paragraph [ref=e167]: Правові межі, HTTP, розвідка, OWASP Top 10, ін’єкції й XSS. Навчишся мислити як атакувальник і описувати вразливості для команди.
              - generic [ref=e168]:
                - generic [ref=e169]: 11 розділів · тест у кожному
                - generic [ref=e170]: Почати →
          - region [ref=e171]:
            - heading "Готуємо" [level=2] [ref=e172]
            - paragraph [ref=e173]: "Обери, що чекаєш найбільше: так вирішуємо, який курс писати далі."
            - generic [ref=e174]:
              - button "Cypress" [ref=e175] [cursor=pointer]
              - button "Selenium + Java" [ref=e176] [cursor=pointer]
              - button "TypeScript" [ref=e177] [cursor=pointer]
              - button "Appium" [ref=e178] [cursor=pointer]
      - contentinfo [ref=e179]:
        - generic [ref=e180]:
          - generic [ref=e181]:
            - link "qa-hub" [ref=e182] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e185]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e186]:
              - link "Telegram-канал" [ref=e187] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e190] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e191]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e192]:
                - button "UA" [pressed] [ref=e193] [cursor=pointer]
                - button "EN" [ref=e194] [cursor=pointer]
          - navigation "Акаунт" [ref=e195]:
            - paragraph [ref=e196]: Акаунт
            - link "Профіль" [ref=e197] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e198] [cursor=pointer]:
              - /url: /privacy.html
  - status
  - generic [ref=e199]:
    - 'button "Доступність: розмір тексту, контраст, шрифт" [ref=e200] [cursor=pointer]'
    - tooltip "Доступність"
```

# Test source

```ts
  1   | // spec: specs/phase2-courses.md
  2   | // seed: tests/seed.spec.ts
  3   | import { expect, test } from '../../src/fixtures';
  4   | import { chapterAt, completeChapter } from '../../src/helpers/course';
  5   | import type { SoonKey } from '../../src/pages/course-catalog-page';
  6   | 
  7   | // The chip keys of test-ids.md "Courses", compared as a set (the DOM order differs: A2).
  8   | const SOON_KEYS: SoonKey[] = ['cypress', 'selenium', 'typescript', 'sql', 'appium'];
  9   | 
  10  | test.describe('CRS-01 Catalog', () => {
  11  |   test(
  12  |     'Guest catalog: two cards, not-started count line',
  13  |     { tag: '@REQ-CRS-01' },
  14  |     async ({ courses, course }) => {
  15  |       // 1. Open /course as a guest with empty storage; N = chapters of the Playwright course
  16  |       await courses.goto();
  17  |       await expect(courses.root).toBeVisible();
  18  |       await expect(courses.cards).toHaveCount(2);
  19  |       await expect(courses.cards.nth(0)).toHaveAttribute('data-key', 'playwright');
  20  |       await expect(courses.cards.nth(1)).toHaveAttribute('data-key', 'api');
  21  |       await expect(courses.chapters('playwright')).toHaveAttribute(
  22  |         'data-value',
  23  |         String(course.length),
  24  |       );
  25  |       await expect(courses.progress('playwright')).toHaveAttribute('data-value', '0');
  26  |       await expect(courses.progress('playwright')).toHaveAttribute(
  27  |         'data-total',
  28  |         String(course.length),
  29  |       );
  30  |       // not started: no bar, the count line instead
  31  |       await expect(courses.bar('playwright')).toHaveCount(0);
  32  | 
  33  |       // 2. Read the cta of both cards
  34  |       await expect(courses.cta('playwright')).toHaveAttribute('data-state', 'start');
  35  |       await expect(courses.cta('api')).toHaveAttribute('data-state', 'start');
  36  |       // the API card's chapter count lives in the app code: it equals its own bar total
  37  |       await expect(courses.chapters('api')).toBeVisible();
  38  |       await expect(courses.progress('api')).toHaveAttribute('data-value', '0');
  39  |       await expect(courses.bar('api')).toHaveCount(0);
  40  |       const apiTotal = await courses.progress('api').getAttribute('data-total');
  41  |       await expect(courses.chapters('api')).toHaveAttribute('data-value', apiTotal ?? '');
  42  |     },
  43  |   );
  44  | 
  45  |   test(
  46  |     'Started course: bar and n / N on the Playwright card only',
  47  |     { tag: '@REQ-CRS-01' },
  48  |     async ({ courses, course, api, user, signIn }) => {
  49  |       // 1. Register, complete the first chapter through scoped calls, sign in, open /course
  50  |       await completeChapter(api, user.token, chapterAt(course, 1));
  51  |       await signIn(user);
  52  |       await courses.goto();
  53  |       await expect(courses.progress('playwright')).toHaveAttribute('data-value', '1');
  54  |       await expect(courses.progress('playwright')).toHaveAttribute(
  55  |         'data-total',
  56  |         String(course.length),
  57  |       );
  58  |       await expect(courses.bar('playwright')).toBeVisible();
  59  |       await expect(courses.chapters('playwright')).toHaveAttribute(
  60  |         'data-value',
  61  |         String(course.length),
  62  |       );
  63  | 
  64  |       // 2. Read the cta of both cards
  65  |       await expect(courses.cta('playwright')).toHaveAttribute('data-state', 'continue');
  66  |       await expect(courses.cta('api')).toHaveAttribute('data-state', 'start');
  67  |       await expect(courses.progress('api')).toHaveAttribute('data-value', '0');
  68  |       await expect(courses.bar('api')).toHaveCount(0);
  69  |     },
  70  |   );
  71  | 
  72  |   test(
  73  |     'Coming-soon chips toggle, persist on reload and unmark',
  74  |     { tag: '@REQ-CRS-01' },
  75  |     async ({ courses, page }) => {
  76  |       // 1. Open /course as a guest; collect the chips
  77  |       await courses.goto();
> 78  |       await expect(courses.soonChips).toHaveCount(SOON_KEYS.length);
      |                                       ^ Error: expect(locator).toHaveCount(expected) failed
  79  |       for (const key of SOON_KEYS) {
  80  |         await expect(courses.soon(key)).toHaveAttribute('data-state', 'idle');
  81  |         await expect(courses.soon(key)).toHaveAttribute('aria-pressed', 'false');
  82  |       }
  83  |       await expect(courses.soon('cypress')).toBeVisible();
  84  |       await expect(courses.soonNote).toHaveCount(0);
  85  | 
  86  |       // 2. Click the cypress chip
  87  |       await courses.soon('cypress').click();
  88  |       await expect(courses.soon('cypress')).toHaveAttribute('data-state', 'clicked');
  89  |       await expect(courses.soon('cypress')).toHaveAttribute('aria-pressed', 'true');
  90  |       await expect(courses.soon('cypress')).toContainText('✓');
  91  |       await expect(courses.soonNote).toBeVisible();
  92  |       await expect(courses.soonNote).toHaveRole('status');
  93  |       for (const key of SOON_KEYS.filter((k) => k !== 'cypress')) {
  94  |         await expect(courses.soon(key)).toHaveAttribute('data-state', 'idle');
  95  |       }
  96  | 
  97  |       // 3. Reload the page
  98  |       await page.reload();
  99  |       await expect(courses.soon('cypress')).toHaveAttribute('data-state', 'clicked');
  100 |       await expect(courses.soonNote).toBeVisible();
  101 | 
  102 |       // 4. Click the cypress chip a second time
  103 |       await courses.soon('cypress').click();
  104 |       await expect(courses.soon('cypress')).toHaveAttribute('data-state', 'idle');
  105 |       await expect(courses.soon('cypress')).toHaveAttribute('aria-pressed', 'false');
  106 |       await expect(courses.soon('cypress')).not.toContainText('✓');
  107 |       await expect(courses.soonNote).toHaveCount(0);
  108 | 
  109 |       // 5. Reload the page again
  110 |       await page.reload();
  111 |       await expect(courses.soon('cypress')).toHaveAttribute('data-state', 'idle');
  112 |     },
  113 |   );
  114 | });
  115 | 
```