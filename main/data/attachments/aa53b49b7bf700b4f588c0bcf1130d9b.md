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
    14 × locator resolved to 4 elements
       - unexpected value "4"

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
        - generic [ref=e9]: qa-hub
      - navigation "Бічне меню" [ref=e10]:
        - generic [ref=e11]:
          - link "Головна" [ref=e12] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=e14] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=e16] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=e18] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=e20] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=e22] [cursor=pointer]:
            - /url: /stats
        - generic [ref=e24]:
          - paragraph [ref=e25]: Спільнота
          - link "Лідери" [ref=e26] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=e28] [cursor=pointer]:
            - /url: /games
            - generic [ref=e29]: Ігри
            - generic [ref=e30]: нове
      - generic [ref=e31]:
        - button "Підтримати автора" [ref=e32] [cursor=pointer]
        - button "Допомога й відгук" [ref=e37] [cursor=pointer]
        - group "Мова" [ref=e40]:
          - button "UA" [pressed] [ref=e41] [cursor=pointer]
          - button "EN" [ref=e42] [cursor=pointer]
        - generic [ref=e43]:
          - 'link "Гість: Профіль" [ref=e44] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e45]: Г
            - generic [ref=e46]: Гість
          - link "Увійти" [ref=e48] [cursor=pointer]:
            - /url: /login?next=%2Fcourse
    - generic [ref=e51]:
      - banner [ref=e53]:
        - generic [ref=e55]:
          - 'button "Вигляд: тема й доступність" [ref=e56] [cursor=pointer]'
          - link "Увійти" [ref=e60] [cursor=pointer]:
            - /url: /login?next=%2Fcourse
        - paragraph [ref=e61]:
          - generic [ref=e62]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e63]:
            - link "Увійти" [ref=e64] [cursor=pointer]:
              - /url: /login?next=%2Fcourse
            - text: ·
            - link "Створити акаунт" [ref=e65] [cursor=pointer]:
              - /url: /register?next=%2Fcourse
      - main [ref=e67]:
        - generic [ref=e68]:
          - generic [ref=e69]:
            - heading "Курси" [level=1] [ref=e70]
            - paragraph [ref=e71]: Теорія, практика, тест і картки в одному маршруті по розділах.
          - generic [ref=e72]:
            - link "практика · код Playwright Локатори, авто-очікування, фікстури, моки, CI і trace. Навчишся замінювати sleep на web-first перевірки й розбирати flaky-тести через trace viewer. 12 розділів · тест у кожному Почати →" [ref=e73] [cursor=pointer]:
              - /url: /course/playwright
              - generic [ref=e76]:
                - generic [ref=e77]:
                  - generic [ref=e78]: test
                  - generic [ref=e79]: (
                  - generic [ref=e80]: "'login'"
                  - generic [ref=e81]: ","
                  - generic [ref=e83]: async
                  - generic [ref=e85]: (
                  - generic [ref=e86]: "{"
                  - generic [ref=e88]: page
                  - generic [ref=e90]: "}"
                  - generic [ref=e91]: )
                  - generic [ref=e93]: =
                  - generic [ref=e94]: ">"
                  - generic [ref=e96]: "{"
                - generic [ref=e97]:
                  - generic [ref=e99]: await
                  - generic [ref=e101]: page
                  - generic [ref=e102]: .
                  - generic [ref=e103]: goto
                  - generic [ref=e104]: (
                  - generic [ref=e105]: "'/login'"
                  - generic [ref=e106]: )
                  - generic [ref=e107]: ;
                - generic [ref=e108]:
                  - generic [ref=e110]: await
                  - generic [ref=e112]: page
                  - generic [ref=e113]: .
                  - generic [ref=e114]: getByLabel
                  - generic [ref=e115]: (
                  - generic [ref=e116]: "'Email'"
                  - generic [ref=e117]: )
                  - generic [ref=e118]: .
                  - generic [ref=e119]: fill
                  - generic [ref=e120]: (
                  - generic [ref=e121]: u
                  - generic [ref=e122]: )
                  - generic [ref=e123]: ;
                - generic [ref=e124]:
                  - text: ›
                  - generic [ref=e125]: await
                  - generic [ref=e127]: expect
                  - generic [ref=e128]: (
                  - generic [ref=e129]: page
                  - generic [ref=e130]: )
              - generic [ref=e132]: практика · код
              - heading "Playwright" [level=2] [ref=e134]
              - paragraph [ref=e135]: Локатори, авто-очікування, фікстури, моки, CI і trace. Навчишся замінювати sleep на web-first перевірки й розбирати flaky-тести через trace viewer.
              - generic [ref=e136]:
                - generic [ref=e137]: 12 розділів · тест у кожному
                - generic [ref=e138]: Почати →
            - link "теорія + тести API тестування HTTP, статус-коди, авторизація, контракти й чеклист. Навчишся розбирати HTTP-запит і відповідь і перевіряти API за чеклистом QA Engineer. 13 розділів · тест у кожному Почати →" [ref=e139] [cursor=pointer]:
              - /url: /course/api
              - generic [ref=e142]:
                - generic [ref=e143]:
                  - generic [ref=e144]: POST
                  - generic [ref=e146]: /
                  - generic [ref=e147]: login
                  - generic [ref=e149]: →
                  - generic [ref=e151]: "200"
                - generic [ref=e152]:
                  - generic [ref=e153]: Authorization
                  - generic [ref=e154]: ":"
                  - generic [ref=e156]: Bearer
                  - generic [ref=e158]: eyJhbGci
                  - generic [ref=e159]: …
                - generic [ref=e160]:
                  - generic [ref=e161]: GET
                  - generic [ref=e163]: /
                  - generic [ref=e164]: users
                  - generic [ref=e165]: "?"
                  - generic [ref=e166]: page
                  - generic [ref=e167]: =
                  - generic [ref=e168]: "2"
                  - generic [ref=e170]: →
                  - generic [ref=e172]: "401"
                - generic [ref=e173]:
                  - text: ›
                  - generic [ref=e174]: GET
                  - generic [ref=e175]: /users
                  - generic [ref=e176]: →
                  - generic [ref=e178]: "200"
              - generic [ref=e180]: теорія + тести
              - heading "API тестування" [level=2] [ref=e182]
              - paragraph [ref=e183]: HTTP, статус-коди, авторизація, контракти й чеклист. Навчишся розбирати HTTP-запит і відповідь і перевіряти API за чеклистом QA Engineer.
              - generic [ref=e184]:
                - generic [ref=e185]: 13 розділів · тест у кожному
                - generic [ref=e186]: Почати →
            - link "теорія + тести QA Fundamentals Принципи тестування, тест-дизайн, баг-репорти, процеси й ситуаційні питання. Навчишся будувати тест-кейси за техніками й упевнено відповідати на співбесіді з основ QA. 9 розділів · тест у кожному Почати →" [ref=e187] [cursor=pointer]:
              - /url: /course/qa-fundamentals
              - generic [ref=e190]:
                - generic [ref=e191]:
                  - generic [ref=e192]: BUG
                  - generic [ref=e193]: "-"
                  - generic [ref=e194]: "142"
                  - generic [ref=e195]: ":"
                  - generic [ref=e197]: Pay
                  - generic [ref=e199]: button
                  - generic [ref=e201]: stays
                  - generic [ref=e203]: disabled
                - generic [ref=e204]:
                  - generic [ref=e205]: steps
                  - generic [ref=e206]: ":"
                  - generic [ref=e208]: "3"
                  - generic [ref=e210]: ·
                  - generic [ref=e212]: expected
                  - generic [ref=e214]: ≠
                  - generic [ref=e216]: actual
                - generic [ref=e217]:
                  - generic [ref=e218]: env
                  - generic [ref=e219]: ":"
                  - generic [ref=e221]: Chrome
                  - generic [ref=e223]: "131"
                  - generic [ref=e225]: ·
                  - generic [ref=e227]: staging
                - generic [ref=e228]:
                  - text: ›
                  - generic [ref=e229]: severity
                  - generic [ref=e230]: ≠
                  - generic [ref=e231]: priority
              - generic [ref=e233]: теорія + тести
              - heading "QA Fundamentals" [level=2] [ref=e235]
              - paragraph [ref=e236]: Принципи тестування, тест-дизайн, баг-репорти, процеси й ситуаційні питання. Навчишся будувати тест-кейси за техніками й упевнено відповідати на співбесіді з основ QA.
              - generic [ref=e237]:
                - generic [ref=e238]: 9 розділів · тест у кожному
                - generic [ref=e239]: Почати →
            - link "практика · код SQL Basics SELECT, JOIN, агрегати, підзапити, транзакції й віконні функції. Навчишся писати запити для перевірки даних і розв’язувати класичні SQL-задачі зі співбесід. 10 розділів · тест у кожному Почати →" [ref=e240] [cursor=pointer]:
              - /url: /course/sql
              - generic [ref=e243]:
                - generic [ref=e244]:
                  - generic [ref=e245]: SELECT
                  - generic [ref=e247]: email
                  - generic [ref=e249]: FROM
                  - generic [ref=e251]: users
                - generic [ref=e252]:
                  - generic [ref=e253]: WHERE
                  - generic [ref=e255]: created_at
                  - generic [ref=e257]: ">"
                  - generic [ref=e259]: NOW
                  - generic [ref=e260]: (
                  - generic [ref=e261]: )
                  - generic [ref=e263]: "-"
                  - generic [ref=e265]: "7"
                - generic [ref=e266]:
                  - generic [ref=e267]: GROUP
                  - generic [ref=e269]: BY
                  - generic [ref=e271]: email
                  - generic [ref=e273]: HAVING
                  - generic [ref=e275]: COUNT
                  - generic [ref=e276]: (
                  - generic [ref=e277]: "*"
                  - generic [ref=e278]: )
                  - generic [ref=e280]: ">"
                  - generic [ref=e282]: "1"
                - generic [ref=e283]:
                  - text: ›
                  - generic [ref=e284]: SELECT
                  - generic [ref=e285]: …
                  - generic [ref=e286]: JOIN
              - generic [ref=e288]: практика · код
              - heading "SQL Basics" [level=2] [ref=e290]
              - paragraph [ref=e291]: SELECT, JOIN, агрегати, підзапити, транзакції й віконні функції. Навчишся писати запити для перевірки даних і розв’язувати класичні SQL-задачі зі співбесід.
              - generic [ref=e292]:
                - generic [ref=e293]: 10 розділів · тест у кожному
                - generic [ref=e294]: Почати →
            - link "теорія + тести Penetration Testing Правові межі, HTTP, розвідка, OWASP Top 10, ін’єкції й XSS. Навчишся мислити як атакувальник і описувати вразливості для команди. 11 розділів · тест у кожному Почати →" [ref=e295] [cursor=pointer]:
              - /url: /course/pentest
              - generic [ref=e298]:
                - generic [ref=e299]:
                  - generic [ref=e300]: $
                  - generic [ref=e302]: nmap
                  - generic [ref=e304]: "-"
                  - generic [ref=e305]: sV
                  - generic [ref=e307]: 10.10.11.24
                - generic [ref=e308]:
                  - generic [ref=e309]: 80/tcp
                  - generic [ref=e311]: open
                  - generic [ref=e313]: http
                  - generic [ref=e315]: nginx
                  - generic [ref=e317]: "1.24"
                - generic [ref=e318]:
                  - generic [ref=e319]: GET
                  - generic [ref=e321]: /
                  - generic [ref=e322]: item
                  - generic [ref=e323]: "?"
                  - generic [ref=e324]: id
                  - generic [ref=e325]: =
                  - generic [ref=e326]: "1"
                  - generic [ref=e328]: →
                  - generic [ref=e330]: "200"
                - generic [ref=e331]:
                  - text: ›
                  - generic [ref=e332]: id=
                  - generic [ref=e333]: 1' OR 1=1 --
              - generic [ref=e335]: теорія + тести
              - heading "Penetration Testing" [level=2] [ref=e337]
              - paragraph [ref=e338]: Правові межі, HTTP, розвідка, OWASP Top 10, ін’єкції й XSS. Навчишся мислити як атакувальник і описувати вразливості для команди.
              - generic [ref=e339]:
                - generic [ref=e340]: 11 розділів · тест у кожному
                - generic [ref=e341]: Почати →
          - region [ref=e342]:
            - heading "Готуємо" [level=2] [ref=e343]
            - paragraph [ref=e344]: "Обери, що чекаєш найбільше: так вирішуємо, який курс писати далі."
            - generic [ref=e345]:
              - button "Cypress" [ref=e346] [cursor=pointer]
              - button "Selenium + Java" [ref=e347] [cursor=pointer]
              - button "TypeScript" [ref=e348] [cursor=pointer]
              - button "Appium" [ref=e349] [cursor=pointer]
      - contentinfo [ref=e350]:
        - generic [ref=e351]:
          - generic [ref=e352]:
            - link "qa-hub" [ref=e353] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e356]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e357]:
              - link "Telegram-канал" [ref=e358] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e361] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e362]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e363]:
                - button "UA" [pressed] [ref=e364] [cursor=pointer]
                - button "EN" [ref=e365] [cursor=pointer]
          - navigation "Акаунт" [ref=e366]:
            - paragraph [ref=e367]: Акаунт
            - link "Профіль" [ref=e368] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e369] [cursor=pointer]:
              - /url: /privacy.html
  - status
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