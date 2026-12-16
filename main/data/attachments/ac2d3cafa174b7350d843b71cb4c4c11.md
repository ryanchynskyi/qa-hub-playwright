# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/course-page.spec.ts >> CRS-02 Course page >> course-chapter-lessons equals articles plus Практика, Тест and Картки that exist
- Location: tests/e2e/course-page.spec.ts:71:3

# Error details

```
Error: a checked row without code

expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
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
            - /url: /login?next=%2Fcourse%2Fplaywright
    - generic [ref=e56]:
      - banner [ref=e58]:
        - generic [ref=e59]:
          - paragraph [ref=e60]: qa-hub / Курси
          - generic [ref=e61]:
            - 'button "Вигляд: тема й доступність" [ref=e62] [cursor=pointer]'
            - link "Увійти" [ref=e66] [cursor=pointer]:
              - /url: /login?next=%2Fcourse%2Fplaywright
        - paragraph [ref=e67]:
          - generic [ref=e68]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e69]:
            - link "Увійти" [ref=e70] [cursor=pointer]:
              - /url: /login?next=%2Fcourse%2Fplaywright
            - text: ·
            - link "Створити акаунт" [ref=e71] [cursor=pointer]:
              - /url: /register?next=%2Fcourse%2Fplaywright
      - main [ref=e73]:
        - generic [ref=e74]:
          - generic [ref=e75]:
            - generic [ref=e76]:
              - paragraph [ref=e77]: Курс для повторення
              - heading "Playwright" [level=1] [ref=e78]
              - paragraph [ref=e79]: "Від архітектури і локаторів до фікстур, моків, API-тестів і CI. Кожен розділ: коротка теорія, практика з кодом, тест і картки."
              - generic [ref=e80]:
                - generic [ref=e81]: 12 розділів
                - generic [ref=e82]: 44 статті
                - generic [ref=e83]: 226 питань
                - generic [ref=e84]: 27 карток
            - generic [ref=e87]:
              - generic [ref=e88]:
                - generic [ref=e89]: test
                - generic [ref=e90]: (
                - generic [ref=e91]: "'login'"
                - generic [ref=e92]: ","
                - generic [ref=e94]: async
                - generic [ref=e96]: (
                - generic [ref=e97]: "{"
                - generic [ref=e99]: page
                - generic [ref=e101]: "}"
                - generic [ref=e102]: )
                - generic [ref=e104]: =
                - generic [ref=e105]: ">"
                - generic [ref=e107]: "{"
              - generic [ref=e108]:
                - generic [ref=e110]: await
                - generic [ref=e112]: page
                - generic [ref=e113]: .
                - generic [ref=e114]: goto
                - generic [ref=e115]: (
                - generic [ref=e116]: "'/login'"
                - generic [ref=e117]: )
                - generic [ref=e118]: ;
              - generic [ref=e119]:
                - generic [ref=e121]: await
                - generic [ref=e123]: page
                - generic [ref=e124]: .
                - generic [ref=e125]: getByLabel
                - generic [ref=e126]: (
                - generic [ref=e127]: "'Email'"
                - generic [ref=e128]: )
                - generic [ref=e129]: .
                - generic [ref=e130]: fill
                - generic [ref=e131]: (
                - generic [ref=e132]: u
                - generic [ref=e133]: )
                - generic [ref=e134]: ;
              - generic [ref=e135]:
                - text: ›
                - generic [ref=e136]: await
                - generic [ref=e138]: expect
                - generic [ref=e139]: (
                - generic [ref=e140]: page
                - generic [ref=e141]: )
          - complementary "Про курс" [ref=e143]:
            - generic [ref=e144]:
              - heading "Про курс" [level=2] [ref=e146]
              - paragraph [ref=e147]: Пройдено 0 з 12 розділів
              - progressbar "Пройдено 0 з 12 розділів" [ref=e148]
            - link "Почати курс →" [ref=e161] [cursor=pointer]:
              - /url: /course/playwright/pw-arch/article/1
          - generic [ref=e162]:
            - generic [ref=e163]:
              - heading "Програма" [level=2] [ref=e164]
              - generic [ref=e165]: У кожному розділі статті, практика з кодом, тест і картки
            - list [ref=e166]:
              - listitem [ref=e167]:
                - button "01 Архітектура і ізоляція Зараз" [expanded] [ref=e168] [cursor=pointer]:
                  - generic [ref=e169]: "01"
                  - generic [ref=e170]: Архітектура і ізоляція
                  - generic [ref=e171]: Зараз
                - list [ref=e172]:
                  - listitem [ref=e173]: "Розділ 1:"
                  - listitem [ref=e174]:
                    - link "стаття 1" [ref=e175] [cursor=pointer]:
                      - /url: /course/playwright/pw-arch/article/1
                  - listitem [ref=e176]:
                    - link "стаття 2" [ref=e177] [cursor=pointer]:
                      - /url: /course/playwright/pw-arch/article/2
                  - listitem [ref=e178]:
                    - link "стаття 3" [ref=e179] [cursor=pointer]:
                      - /url: /course/playwright/pw-arch/article/3
                  - listitem [ref=e180]:
                    - link "тест" [ref=e181] [cursor=pointer]:
                      - /url: /course/playwright/pw-arch/test
                  - listitem [ref=e182]:
                    - link "картки" [ref=e183] [cursor=pointer]:
                      - /url: /course/playwright/pw-arch/cards
              - listitem [ref=e184]:
                - button "02 Browser, Context, Page 6 кроків" [ref=e185] [cursor=pointer]:
                  - generic [ref=e186]: "02"
                  - generic [ref=e187]: Browser, Context, Page
                  - generic [ref=e188]: 6 кроків
              - listitem [ref=e189]:
                - generic [ref=e190]:
                  - generic [ref=e195]: Локатори
                  - generic [ref=e196]: 7 кроків
              - listitem [ref=e197]:
                - generic [ref=e198]:
                  - generic [ref=e203]: Auto-waiting і web-first асерти
                  - generic [ref=e204]: 7 кроків
              - listitem [ref=e205]:
                - generic [ref=e206]:
                  - generic [ref=e211]: "Взаємодія: дії, вкладки, фрейми, файли, діалоги"
                  - generic [ref=e212]: 7 кроків
              - listitem [ref=e213]:
                - generic [ref=e214]:
                  - generic [ref=e219]: Фікстури й структура тестів
                  - generic [ref=e220]: 7 кроків
              - listitem [ref=e221]:
                - generic [ref=e222]:
                  - generic [ref=e227]: "Мережа: route і моки"
                  - generic [ref=e228]: 6 кроків
              - listitem [ref=e229]:
                - generic [ref=e230]:
                  - generic [ref=e235]: API-тести в Playwright
                  - generic [ref=e236]: 5 кроків
              - listitem [ref=e237]:
                - generic [ref=e238]:
                  - generic [ref=e243]: Авторизація і storageState
                  - generic [ref=e244]: 7 кроків
              - listitem [ref=e245]:
                - generic [ref=e246]:
                  - generic [ref=e251]: Конфіг, проєкти, паралельність, CI
                  - generic [ref=e252]: 8 кроків
              - listitem [ref=e253]:
                - generic [ref=e254]:
                  - generic [ref=e259]: Дебаг, trace viewer, звіти, flaky
                  - generic [ref=e260]: 7 кроків
              - listitem [ref=e261]:
                - generic [ref=e262]:
                  - generic [ref=e267]: Емуляція і середовище
                  - generic [ref=e268]: 6 кроків
          - generic [ref=e269]:
            - generic [ref=e270]:
              - heading "Гостям відкриті перші 2 розділи" [level=3] [ref=e271]
              - paragraph [ref=e272]: Увійди, щоб відкрити решту 10 розділів. Прогрес з цього браузера ми запропонуємо перенести в акаунт.
              - generic [ref=e273]:
                - link "Увійти" [ref=e274] [cursor=pointer]:
                  - /url: /login?next=%2Fcourse%2Fplaywright
                - link "Створити акаунт" [ref=e275] [cursor=pointer]:
                  - /url: /register?next=%2Fcourse%2Fplaywright
            - generic [ref=e276]:
              - button "Закрити" [ref=e277] [cursor=pointer]
              - heading "Чого навчишся" [level=2] [ref=e280]
              - list [ref=e281]:
                - listitem [ref=e282]: → Пояснювати архітектуру Playwright і ізоляцію через context
                - listitem [ref=e283]: → Писати стійкі локатори й розуміти strict mode
                - listitem [ref=e284]: → Замінити sleep на auto-waiting і web-first асерти
                - listitem [ref=e285]: → Будувати фікстури, моки мережі й API-тести
                - listitem [ref=e286]: → Налаштувати проєкти, паралельність і CI, розбирати flaky через trace
      - contentinfo [ref=e287]:
        - generic [ref=e288]:
          - generic [ref=e289]:
            - link "qa-hub" [ref=e290] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e298]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e299]:
              - link "Telegram-канал" [ref=e300] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e303] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e304]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e305]:
                - button "UA" [pressed] [ref=e306] [cursor=pointer]
                - button "EN" [ref=e307] [cursor=pointer]
          - navigation "Акаунт" [ref=e308]:
            - paragraph [ref=e309]: Акаунт
            - link "Профіль" [ref=e310] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e311] [cursor=pointer]:
              - /url: /privacy.html
  - status
```

# Test source

```ts
  1   | // spec: specs/phase2-courses.md
  2   | // seed: tests/seed.spec.ts
  3   | import { expect, test } from '../../src/fixtures';
  4   | import { chapterAt, GUEST_CHAPTERS, lessonCount } from '../../src/helpers/course';
  5   | 
  6   | const NEXT = encodeURIComponent('/course/playwright');
  7   | 
  8   | test.describe('CRS-02 Course page', () => {
  9   |   test(
  10  |     'Guest sees chapters 1-2 open and the rest locked, with the guest box',
  11  |     { tag: '@REQ-CRS-02' },
  12  |     async ({ coursePage, course }) => {
  13  |       // 1. Open /course/playwright as a guest; take the chapter list from the course shape
  14  |       await coursePage.goto();
  15  |       await expect(coursePage.chapters).toHaveCount(course.length);
  16  |       expect(await coursePage.chapterIds()).toEqual(course.map((c) => c.id));
  17  |       // table per row: [id, state, toggle count]
  18  |       const rows = course.map(
  19  |         (c) =>
  20  |           [
  21  |             c.id,
  22  |             c.position === 1 ? 'current' : c.position <= GUEST_CHAPTERS ? 'todo' : 'locked',
  23  |             c.position <= GUEST_CHAPTERS ? 1 : 0,
  24  |           ] as const,
  25  |       );
  26  |       for (const [id, state, toggles] of rows) {
  27  |         await expect(coursePage.chapter(id)).toHaveAttribute('data-state', state);
  28  |         await expect(coursePage.toggle(id)).toHaveCount(toggles);
  29  |       }
  30  | 
  31  |       // 2. Inspect course-guest-box
  32  |       await expect(coursePage.guestBox).toBeVisible();
  33  |       await expect(coursePage.guestLogin).toHaveAttribute('href', `/login?next=${NEXT}`);
  34  |       await expect(coursePage.guestRegister).toHaveAttribute('href', `/register?next=${NEXT}`);
  35  |       await expect(coursePage.reset).toHaveCount(0);
  36  |     },
  37  |   );
  38  | 
  39  |   test(
  40  |     'Guest login link of the box goes to the login form with next',
  41  |     { tag: '@REQ-CRS-02' },
  42  |     async ({ coursePage, auth, page }) => {
  43  |       // 1. Open /course/playwright as a guest and click course-guest-login
  44  |       await coursePage.goto();
  45  |       await coursePage.guestLogin.click();
  46  |       await expect(page).toHaveURL(
  47  |         (url) => url.pathname === '/login' && url.searchParams.get('next') === '/course/playwright',
  48  |       );
  49  |       await expect(auth.email).toBeVisible();
  50  |     },
  51  |   );
  52  | 
  53  |   test(
  54  |     'Signed in: nothing locked, no guest box',
  55  |     { tag: '@REQ-CRS-02' },
  56  |     async ({ coursePage, course, user, signIn }) => {
  57  |       // 1. Sign in a fresh account, open /course/playwright
  58  |       await signIn(user);
  59  |       await coursePage.goto();
  60  |       await expect(coursePage.chapters).toHaveCount(course.length);
  61  |       // table per row: [id, state]; the first is current, the rest todo
  62  |       const rows = course.map((c) => [c.id, c.position === 1 ? 'current' : 'todo'] as const);
  63  |       for (const [id, state] of rows) {
  64  |         await expect(coursePage.chapter(id)).toHaveAttribute('data-state', state);
  65  |       }
  66  |       await expect(coursePage.guestBox).toHaveCount(0);
  67  |       await expect(coursePage.guestLogin).toHaveCount(0);
  68  |     },
  69  |   );
  70  | 
  71  |   test(
  72  |     'course-chapter-lessons equals articles plus Практика, Тест and Картки that exist',
  73  |     { tag: '@REQ-CRS-02' },
  74  |     async ({ coursePage, course }) => {
  75  |       // 1. Open /course/playwright as a guest; every todo and locked row carries its step count
  76  |       await coursePage.goto();
  77  |       await expect(coursePage.chapters).toHaveCount(course.length);
  78  |       const checked = course.filter((c) => c.position > 1);
  79  |       // the rows must hold a chapter without Практика and one without Картки, or the formula is untested
  80  |       expect(
  81  |         checked.some((c) => c.code.length === 0),
  82  |         'a checked row without code',
> 83  |       ).toBe(true);
      |         ^ Error: a checked row without code
  84  |       expect(
  85  |         checked.some((c) => c.cards.length === 0),
  86  |         'a checked row without cards',
  87  |       ).toBe(true);
  88  |       const rows = checked.map((c) => [c.id, lessonCount(c)] as const);
  89  |       for (const [id, lessons] of rows) {
  90  |         await expect(coursePage.lessons(id)).toHaveAttribute('data-value', String(lessons));
  91  |       }
  92  | 
  93  |       // 2. Look at the first (current) row
  94  |       const first = chapterAt(course, 1).id;
  95  |       await expect(coursePage.chapter(first)).toHaveAttribute('data-state', 'current');
  96  |       await expect(coursePage.lessons(first)).toHaveCount(0);
  97  |     },
  98  |   );
  99  | });
  100 | 
```