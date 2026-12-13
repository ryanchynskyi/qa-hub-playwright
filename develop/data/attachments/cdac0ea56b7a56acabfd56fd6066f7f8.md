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
      - generic [ref=e36]:
        - button "Підтримати автора" [ref=e37] [cursor=pointer]
        - button "Допомога й відгук" [ref=e42] [cursor=pointer]
        - group "Мова" [ref=e45]:
          - button "UA" [pressed] [ref=e46] [cursor=pointer]
          - button "EN" [ref=e47] [cursor=pointer]
        - generic [ref=e48]:
          - 'link "Гість: Профіль" [ref=e49] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e50]: Г
            - generic [ref=e51]: Гість
          - link "Увійти" [ref=e53] [cursor=pointer]:
            - /url: /login?next=%2Fcourse
    - generic [ref=e56]:
      - banner [ref=e58]:
        - generic [ref=e60]:
          - 'button "Вигляд: тема й доступність" [ref=e61] [cursor=pointer]'
          - link "Увійти" [ref=e65] [cursor=pointer]:
            - /url: /login?next=%2Fcourse
        - paragraph [ref=e66]:
          - generic [ref=e67]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e68]:
            - link "Увійти" [ref=e69] [cursor=pointer]:
              - /url: /login?next=%2Fcourse
            - text: ·
            - link "Створити акаунт" [ref=e70] [cursor=pointer]:
              - /url: /register?next=%2Fcourse
      - main [ref=e72]:
        - generic [ref=e73]:
          - generic [ref=e74]:
            - heading "Курси" [level=1] [ref=e75]
            - paragraph [ref=e76]: Теорія, практика, тест і картки в одному маршруті по розділах.
          - generic [ref=e77]:
            - link "практика · код Playwright Локатори, авто-очікування, фікстури, моки, CI і trace. Навчишся замінювати sleep на web-first перевірки й розбирати flaky-тести через trace viewer. 12 розділів · тест у кожному Почати →" [ref=e78] [cursor=pointer]:
              - /url: /course/playwright
              - generic [ref=e81]:
                - generic [ref=e82]:
                  - generic [ref=e83]: test
                  - generic [ref=e84]: (
                  - generic [ref=e85]: "'login'"
                  - generic [ref=e86]: ","
                  - generic [ref=e88]: async
                  - generic [ref=e90]: (
                  - generic [ref=e91]: "{"
                  - generic [ref=e93]: page
                  - generic [ref=e95]: "}"
                  - generic [ref=e96]: )
                  - generic [ref=e98]: =
                  - generic [ref=e99]: ">"
                  - generic [ref=e101]: "{"
                - generic [ref=e102]:
                  - generic [ref=e104]: await
                  - generic [ref=e106]: page
                  - generic [ref=e107]: .
                  - generic [ref=e108]: goto
                  - generic [ref=e109]: (
                  - generic [ref=e110]: "'/login'"
                  - generic [ref=e111]: )
                  - generic [ref=e112]: ;
                - generic [ref=e113]:
                  - generic [ref=e115]: await
                  - generic [ref=e117]: page
                  - generic [ref=e118]: .
                  - generic [ref=e119]: getByLabel
                  - generic [ref=e120]: (
                  - generic [ref=e121]: "'Email'"
                  - generic [ref=e122]: )
                  - generic [ref=e123]: .
                  - generic [ref=e124]: fill
                  - generic [ref=e125]: (
                  - generic [ref=e126]: u
                  - generic [ref=e127]: )
                  - generic [ref=e128]: ;
                - generic [ref=e129]:
                  - text: ›
                  - generic [ref=e130]: await
                  - generic [ref=e132]: expect
                  - generic [ref=e133]: (
                  - generic [ref=e134]: page
                  - generic [ref=e135]: )
              - generic [ref=e137]: практика · код
              - heading "Playwright" [level=2] [ref=e139]
              - paragraph [ref=e140]: Локатори, авто-очікування, фікстури, моки, CI і trace. Навчишся замінювати sleep на web-first перевірки й розбирати flaky-тести через trace viewer.
              - generic [ref=e141]:
                - generic [ref=e142]: 12 розділів · тест у кожному
                - generic [ref=e143]: Почати →
            - link "теорія + тести API тестування HTTP, статус-коди, авторизація, контракти й чеклист. Навчишся розбирати HTTP-запит і відповідь і перевіряти API за чеклистом QA Engineer. 13 розділів · тест у кожному Почати →" [ref=e144] [cursor=pointer]:
              - /url: /course/api
              - generic [ref=e147]:
                - generic [ref=e148]:
                  - generic [ref=e149]: POST
                  - generic [ref=e151]: /
                  - generic [ref=e152]: login
                  - generic [ref=e154]: →
                  - generic [ref=e156]: "200"
                - generic [ref=e157]:
                  - generic [ref=e158]: Authorization
                  - generic [ref=e159]: ":"
                  - generic [ref=e161]: Bearer
                  - generic [ref=e163]: eyJhbGci
                  - generic [ref=e164]: …
                - generic [ref=e165]:
                  - generic [ref=e166]: GET
                  - generic [ref=e168]: /
                  - generic [ref=e169]: users
                  - generic [ref=e170]: "?"
                  - generic [ref=e171]: page
                  - generic [ref=e172]: =
                  - generic [ref=e173]: "2"
                  - generic [ref=e175]: →
                  - generic [ref=e177]: "401"
                - generic [ref=e178]:
                  - text: ›
                  - generic [ref=e179]: GET
                  - generic [ref=e180]: /users
                  - generic [ref=e181]: →
                  - generic [ref=e183]: "200"
              - generic [ref=e185]: теорія + тести
              - heading "API тестування" [level=2] [ref=e187]
              - paragraph [ref=e188]: HTTP, статус-коди, авторизація, контракти й чеклист. Навчишся розбирати HTTP-запит і відповідь і перевіряти API за чеклистом QA Engineer.
              - generic [ref=e189]:
                - generic [ref=e190]: 13 розділів · тест у кожному
                - generic [ref=e191]: Почати →
            - link "теорія + тести QA Fundamentals Принципи тестування, тест-дизайн, баг-репорти, процеси й ситуаційні питання. Навчишся будувати тест-кейси за техніками й упевнено відповідати на співбесіді з основ QA. 9 розділів · тест у кожному Почати →" [ref=e192] [cursor=pointer]:
              - /url: /course/qa-fundamentals
              - generic [ref=e195]:
                - generic [ref=e196]:
                  - generic [ref=e197]: BUG
                  - generic [ref=e198]: "-"
                  - generic [ref=e199]: "142"
                  - generic [ref=e200]: ":"
                  - generic [ref=e202]: Pay
                  - generic [ref=e204]: button
                  - generic [ref=e206]: stays
                  - generic [ref=e208]: disabled
                - generic [ref=e209]:
                  - generic [ref=e210]: steps
                  - generic [ref=e211]: ":"
                  - generic [ref=e213]: "3"
                  - generic [ref=e215]: ·
                  - generic [ref=e217]: expected
                  - generic [ref=e219]: ≠
                  - generic [ref=e221]: actual
                - generic [ref=e222]:
                  - generic [ref=e223]: env
                  - generic [ref=e224]: ":"
                  - generic [ref=e226]: Chrome
                  - generic [ref=e228]: "131"
                  - generic [ref=e230]: ·
                  - generic [ref=e232]: staging
                - generic [ref=e233]:
                  - text: ›
                  - generic [ref=e234]: severity
                  - generic [ref=e235]: ≠
                  - generic [ref=e236]: priority
              - generic [ref=e238]: теорія + тести
              - heading "QA Fundamentals" [level=2] [ref=e240]
              - paragraph [ref=e241]: Принципи тестування, тест-дизайн, баг-репорти, процеси й ситуаційні питання. Навчишся будувати тест-кейси за техніками й упевнено відповідати на співбесіді з основ QA.
              - generic [ref=e242]:
                - generic [ref=e243]: 9 розділів · тест у кожному
                - generic [ref=e244]: Почати →
            - link "практика · код SQL Basics SELECT, JOIN, агрегати, підзапити, транзакції й віконні функції. Навчишся писати запити для перевірки даних і розв’язувати класичні SQL-задачі зі співбесід. 10 розділів · тест у кожному Почати →" [ref=e245] [cursor=pointer]:
              - /url: /course/sql
              - generic [ref=e248]:
                - generic [ref=e249]:
                  - generic [ref=e250]: SELECT
                  - generic [ref=e252]: email
                  - generic [ref=e254]: FROM
                  - generic [ref=e256]: users
                - generic [ref=e257]:
                  - generic [ref=e258]: WHERE
                  - generic [ref=e260]: created_at
                  - generic [ref=e262]: ">"
                  - generic [ref=e264]: NOW
                  - generic [ref=e265]: (
                  - generic [ref=e266]: )
                  - generic [ref=e268]: "-"
                  - generic [ref=e270]: "7"
                - generic [ref=e271]:
                  - generic [ref=e272]: GROUP
                  - generic [ref=e274]: BY
                  - generic [ref=e276]: email
                  - generic [ref=e278]: HAVING
                  - generic [ref=e280]: COUNT
                  - generic [ref=e281]: (
                  - generic [ref=e282]: "*"
                  - generic [ref=e283]: )
                  - generic [ref=e285]: ">"
                  - generic [ref=e287]: "1"
                - generic [ref=e288]:
                  - text: ›
                  - generic [ref=e289]: SELECT
                  - generic [ref=e290]: …
                  - generic [ref=e291]: JOIN
              - generic [ref=e293]: практика · код
              - heading "SQL Basics" [level=2] [ref=e295]
              - paragraph [ref=e296]: SELECT, JOIN, агрегати, підзапити, транзакції й віконні функції. Навчишся писати запити для перевірки даних і розв’язувати класичні SQL-задачі зі співбесід.
              - generic [ref=e297]:
                - generic [ref=e298]: 10 розділів · тест у кожному
                - generic [ref=e299]: Почати →
            - link "теорія + тести Penetration Testing Правові межі, HTTP, розвідка, OWASP Top 10, ін’єкції й XSS. Навчишся мислити як атакувальник і описувати вразливості для команди. 11 розділів · тест у кожному Почати →" [ref=e300] [cursor=pointer]:
              - /url: /course/pentest
              - generic [ref=e303]:
                - generic [ref=e304]:
                  - generic [ref=e305]: $
                  - generic [ref=e307]: nmap
                  - generic [ref=e309]: "-"
                  - generic [ref=e310]: sV
                  - generic [ref=e312]: 10.10.11.24
                - generic [ref=e313]:
                  - generic [ref=e314]: 80/tcp
                  - generic [ref=e316]: open
                  - generic [ref=e318]: http
                  - generic [ref=e320]: nginx
                  - generic [ref=e322]: "1.24"
                - generic [ref=e323]:
                  - generic [ref=e324]: GET
                  - generic [ref=e326]: /
                  - generic [ref=e327]: item
                  - generic [ref=e328]: "?"
                  - generic [ref=e329]: id
                  - generic [ref=e330]: =
                  - generic [ref=e331]: "1"
                  - generic [ref=e333]: →
                  - generic [ref=e335]: "200"
                - generic [ref=e336]:
                  - text: ›
                  - generic [ref=e337]: id=
                  - generic [ref=e338]: 1' OR 1=1 --
              - generic [ref=e340]: теорія + тести
              - heading "Penetration Testing" [level=2] [ref=e342]
              - paragraph [ref=e343]: Правові межі, HTTP, розвідка, OWASP Top 10, ін’єкції й XSS. Навчишся мислити як атакувальник і описувати вразливості для команди.
              - generic [ref=e344]:
                - generic [ref=e345]: 11 розділів · тест у кожному
                - generic [ref=e346]: Почати →
          - region [ref=e347]:
            - heading "Готуємо" [level=2] [ref=e348]
            - paragraph [ref=e349]: "Обери, що чекаєш найбільше: так вирішуємо, який курс писати далі."
            - generic [ref=e350]:
              - button "Cypress" [ref=e351] [cursor=pointer]
              - button "Selenium + Java" [ref=e352] [cursor=pointer]
              - button "TypeScript" [ref=e353] [cursor=pointer]
              - button "Appium" [ref=e354] [cursor=pointer]
      - contentinfo [ref=e355]:
        - generic [ref=e356]:
          - generic [ref=e357]:
            - link "qa-hub" [ref=e358] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e366]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e367]:
              - link "Telegram-канал" [ref=e368] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e371] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e372]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e373]:
                - button "UA" [pressed] [ref=e374] [cursor=pointer]
                - button "EN" [ref=e375] [cursor=pointer]
          - navigation "Акаунт" [ref=e376]:
            - paragraph [ref=e377]: Акаунт
            - link "Профіль" [ref=e378] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e379] [cursor=pointer]:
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