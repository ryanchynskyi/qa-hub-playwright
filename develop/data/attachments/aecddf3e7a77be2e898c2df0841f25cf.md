# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/kb.spec.ts >> knowledge base >> opening an article for the first time gives XP once
- Location: tests/e2e/kb.spec.ts:26:3

# Error details

```
Error: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 14
Received:    12

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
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
            - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
    - generic [ref=e51]:
      - banner [ref=e53]:
        - generic [ref=e54]:
          - paragraph [ref=e55]: qa-hub / База знань
          - generic [ref=e56]:
            - 'button "Вигляд: тема й доступність" [ref=e57] [cursor=pointer]'
            - link "Увійти" [ref=e61] [cursor=pointer]:
              - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
        - paragraph [ref=e62]:
          - generic [ref=e63]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e64]:
            - link "Увійти" [ref=e65] [cursor=pointer]:
              - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
            - text: ·
            - link "Створити акаунт" [ref=e66] [cursor=pointer]:
              - /url: /register?next=%2Fkb%2Fsql%2Fsq-0
      - main [ref=e68]:
        - generic [ref=e69]:
          - searchbox "Пошук" [ref=e75]
          - generic [ref=e76]:
            - navigation "Розділи бази знань" [ref=e77]:
              - generic [aria-hidden] [ref=e78]: Розділи бази знань
              - group [ref=e79]:
                - generic "Playwright" [ref=e80] [cursor=pointer]
              - group [ref=e81]:
                - generic "Cypress" [ref=e82] [cursor=pointer]
              - group [ref=e83]:
                - generic "TypeScript" [ref=e84] [cursor=pointer]
              - group [ref=e85]:
                - generic "QA Fundamentals" [ref=e86] [cursor=pointer]
              - group [ref=e87]:
                - generic "SQL" [ref=e88] [cursor=pointer]
                - link "Основи баз даних" [ref=e89] [cursor=pointer]:
                  - /url: /kb/sql/sq-0
                - link "SELECT і фільтрація" [ref=e90] [cursor=pointer]:
                  - /url: /kb/sql/sq-1
                - link "Агрегація" [ref=e91] [cursor=pointer]:
                  - /url: /kb/sql/sq-2
                - link "JOIN" [ref=e92] [cursor=pointer]:
                  - /url: /kb/sql/sq-3
                - link "Підзапити, CTE, множини" [ref=e93] [cursor=pointer]:
                  - /url: /kb/sql/sq-4
                - link "Зміна даних і транзакції" [ref=e94] [cursor=pointer]:
                  - /url: /kb/sql/sq-5
                - link "Структура бази" [ref=e95] [cursor=pointer]:
                  - /url: /kb/sql/sq-6
                - link "Віконні функції" [ref=e96] [cursor=pointer]:
                  - /url: /kb/sql/sq-7
                - link "SQL у роботі QA" [ref=e97] [cursor=pointer]:
                  - /url: /kb/sql/sq-8
                - link "Задачі зі співбесід" [ref=e98] [cursor=pointer]:
                  - /url: /kb/sql/sq-9
              - group [ref=e99]:
                - generic "API" [ref=e100] [cursor=pointer]
              - button "Ще 14 тем" [ref=e101] [cursor=pointer]
            - generic [ref=e103]:
              - generic [ref=e104]:
                - heading "Основи баз даних" [level=1] [ref=e105]
                - paragraph [ref=e106]: таблиці, ключі, типи, NULL
                - paragraph [ref=e107]:
                  - text: 7 статей ·
                  - generic [ref=e108]: тести 0/12
                  - text: ·
                  - link "перевір себе ›" [ref=e109] [cursor=pointer]:
                    - /url: /quiz/sql?ch=sq-0
              - group "Статті розділу" [ref=e110]:
                - 'button "01: Стаття 1: Що таке реляційна база даних і що таке SQL?" [pressed] [ref=e111] [cursor=pointer]': "01"
                - 'button "02: Стаття 2: Що таке первинний і зовнішній ключ?" [ref=e112] [cursor=pointer]': "02"
                - 'button "03: Стаття 3: Які типи даних QA варто знати?" [ref=e113] [cursor=pointer]': "03"
                - 'button "04: Стаття 4: Що таке NULL і чим він відрізняється від 0 і порожнього рядка?" [ref=e114] [cursor=pointer]': "04"
                - 'button "05: Стаття 5: На які групи поділяються команди SQL?" [ref=e115] [cursor=pointer]': "05"
                - 'button "06: Стаття 6: Навіщо QA знати SQL?" [ref=e116] [cursor=pointer]': "06"
                - 'button "07: Стаття 7: Зв’язки між таблицями і нормалізація" [ref=e117] [cursor=pointer]': "07"
                - 'button "Усі: Розгорнути всі" [ref=e118] [cursor=pointer]': Усі
              - group [ref=e120]:
                - generic "Що таке реляційна база даних і що таке SQL? Junior" [active] [ref=e121]:
                  - heading "Що таке реляційна база даних і що таке SQL?" [level=2] [ref=e122]
                  - generic [ref=e123]: Junior
                - generic [ref=e124]:
                  - paragraph [ref=e125]: "Реляційна база зберігає дані в пов'язаних таблицях із заздалегідь заданою схемою, а SQL — декларативна мова запитів до неї. У запиті описують потрібний результат, а як його знайти, вирішує оптимізатор (наприклад, через індекс). Основа SQL однакова в різних СУБД (SELECT, JOIN, GROUP BY), але діалекти відрізняються деталями: обмеження рядків, функції дат, порожній рядок в Oracle."
                  - figure [ref=e126]:
                    - paragraph [ref=e127]: SQL · Основи
                    - paragraph [ref=e128]: У таблиці три мільйони транзакцій, а потрібні п’ять останніх невдалих. Як їх отримати без циклу?
                  - paragraph [ref=e129]: QA перевіряє, чи невдалі платежі потрапляють у журнал. У базі три мільйони транзакцій, а дивитися треба на п’ять останніх зі статусом FAILED. Можна вивантажити все й відфільтрувати в коді, а можна одним запитом попросити в бази саме це. Цей урок пояснює, з чого складається реляційна база, чому SQL описує результат, а не кроки, і де закінчується «однаковість» SQL у різних СУБД.
                  - heading "Як це працює і чому так" [level=3] [ref=e130]
                  - paragraph [ref=e131]:
                    - text: "Реляційна база зберігає дані в таблицях (формально це відношення, relation). Рядок — це один запис: користувач, рахунок, транзакція. Стовпець — це властивість із фіксованим типом. Схема (набір таблиць, типів і обмежень) задана заздалегідь, і база сама відхиляє те, що їй суперечить: текст у числовому полі, рядок, який посилається на неіснуючий запис. Таблиці пов’язані ключами:"
                    - code [ref=e132]: accounts.user_id
                    - text: вказує на
                    - code [ref=e133]: users.id
                    - text: ", тож кожен факт лежить в одному місці, і копій, які могли б розійтися, немає."
                  - paragraph [ref=e134]: Дві таблиці, пов’язані ключем
                  - figure [ref=e135]:
                    - generic [ref=e136]:
                      - table "Таблиця" [ref=e137]:
                        - caption [ref=e138]: users
                        - rowgroup [ref=e139]:
                          - row [ref=e140]:
                            - columnheader "id" [ref=e141]
                            - columnheader "email" [ref=e142]
                        - rowgroup [ref=e143]:
                          - row [ref=e144]:
                            - cell "1" [ref=e145]
                            - cell "anna@test.com" [ref=e146]
                          - row [ref=e147]:
                            - cell "2" [ref=e148]
                            - cell "ivan@test.com" [ref=e149]
                      - table "Таблиця" [ref=e150]:
                        - caption [ref=e151]: accounts
                        - rowgroup [ref=e152]:
                          - row [ref=e153]:
                            - columnheader "id" [ref=e154]
                            - columnheader "user_id" [ref=e155]
                            - columnheader "balance" [ref=e156]
                        - rowgroup [ref=e157]:
                          - row [ref=e158]:
                            - cell "10" [ref=e159]
                            - cell "1" [ref=e160]
                            - cell "100.00" [ref=e161]
                          - row [ref=e162]:
                            - cell "11" [ref=e163]
                            - cell "1" [ref=e164]
                            - cell "5.50" [ref=e165]
                          - row [ref=e166]:
                            - cell "12" [ref=e167]
                            - cell "2" [ref=e168]
                            - cell "0.00" [ref=e169]
                    - generic [ref=e170]:
                      - text: Схема 1. Рахунки 10 і 11 належать користувачу 1, рахунок 12 користувачу 2. Email зберігається один раз, у
                      - code [ref=e171]: users
                      - text: .
                  - heading "SQL декларативний" [level=3] [ref=e172]
                  - paragraph [ref=e173]: "У запиті описують, який результат потрібен: з якої таблиці, за якою умовою, у якому порядку. Як його знайти, вирішує СУБД: оптимізатор будує план, наприклад, використовує індекс замість повного перегляду таблиці. Тому той самий запит може працювати за мілісекунди чи за хвилини залежно від індексів і статистики, а результат від цього не змінюється."
                  - 'heading "Приклад: від циклу до запиту" [level=3] [ref=e174]'
                  - paragraph [ref=e175]: "Імперативний підхід тягне в застосунок усі три мільйони рядків:"
                  - region "Код" [ref=e176]:
                    - code [ref=e177]: "// імперативно: тягнемо все й фільтруємо самі const all = await db.query('SELECT * FROM transactions'); const failed = all .filter((r) => r.status === 'FAILED') .sort((a, b) => b.created_at - a.created_at) .slice(0, 5);"
                  - paragraph [ref=e178]: "Вузьке місце тут мережа й пам’ять: фільтрація, сортування й обрізання відбуваються після передачі всіх даних. Декларативний запис віддає ту саму роботу базі, яка має індекси й працює поряд із даними:"
                  - region "Код" [ref=e179]:
                    - code [ref=e180]: "-- декларативно: описуємо результат SELECT id, amount, created_at FROM transactions WHERE status = 'FAILED' ORDER BY created_at DESC LIMIT 5;"
                  - paragraph [ref=e181]: "Клієнт отримує п’ять рядків замість трьох мільйонів. Для QA це ще й спосіб перевірити тестові дані, не тягнучи все в автотест: запит можна виконати в клієнті бази (psql, DBeaver, DataGrip) за хвилину."
                  - paragraph [ref=e182]: Два способи отримати п’ять рядків
                  - figure "Схема 2. Обидва підходи дають однаковий результат. Різниця в тому, хто виконує роботу й скільки даних їде мережею." [ref=e183]:
                    - generic [ref=e184]:
                      - generic [ref=e185]:
                        - generic [ref=e186]: Імперативно
                        - paragraph [ref=e187]: Цикл у коді
                        - paragraph [ref=e188]: Вивантажити все, відфільтрувати, відсортувати, обрізати. Багато даних у мережі, багато коду.
                      - generic [ref=e189]:
                        - generic [ref=e190]: Декларативно
                        - paragraph [ref=e191]: Один SQL-запит
                        - paragraph [ref=e192]: Описати результат. План і доступ до даних вибирає база, клієнт отримує лише потрібне.
                  - heading "Межі й діалекти" [level=3] [ref=e194]
                  - paragraph [ref=e195]: "SQL — це стандарт (ISO/IEC 9075), але кожна СУБД додає свій діалект. Основа однакова: SELECT, JOIN, GROUP BY. Відрізняються деталі, і на співбесіді про них можуть спитати:"
                  - region "Код" [ref=e196]:
                    - code [ref=e197]: "-- PostgreSQL, MySQL SELECT id FROM transactions ORDER BY id LIMIT 5; -- SQL Server SELECT TOP 5 id FROM transactions ORDER BY id; -- стандартний запис (PostgreSQL, Oracle 12c+; SQL Server лише з ORDER BY … OFFSET 0 ROWS) SELECT id FROM transactions ORDER BY id FETCH FIRST 5 ROWS ONLY;"
                  - paragraph [ref=e198]:
                    - text: "Інші відмінності: функції дат, типи ("
                    - code [ref=e199]: JSONB
                    - text: "є у PostgreSQL), лапки для імен, поведінка порожнього рядка (Oracle вважає його NULL). Приклади в цьому курсі подано для PostgreSQL. Реляційна модель не єдина: документні сховища (MongoDB) і сховища «ключ-значення» краще підходять, коли схема часто змінюється або зв’язків майже немає, але за гарантіями цілісності й транзакціями реляційні бази поки лишаються основою для фінансових даних. PostgreSQL до того ж вміє зберігати гнучкі документи в"
                    - code [ref=e200]: JSONB
                    - text: .
                  - heading "Типові помилки" [level=3] [ref=e201]
                  - list [ref=e202]:
                    - listitem [ref=e203]: "Думати, що SQL виконується зверху вниз у порядку написання: фактичний порядок інший (є окремий урок)."
                    - listitem [ref=e204]:
                      - text: "Переносити синтаксис одного діалекту в інший без перевірки:"
                      - code [ref=e205]: LIMIT
                      - text: не працює в SQL Server,
                      - code [ref=e206]: TOP
                      - text: не працює в PostgreSQL.
                    - listitem [ref=e207]: Вивантажувати таблицю в код для фільтрації замість запиту.
                    - listitem [ref=e208]: "Вважати базу «просто сховищем»: вона сама перевіряє типи, унікальність і зв’язки."
                    - listitem [ref=e209]: Запускати у спільному середовищі запит, не знаючи, чи він лише читає.
                  - paragraph [ref=e210]: Перевір себе
                  - group [ref=e211] [cursor=pointer]:
                    - generic "Чому запит із WHERE і ORDER BY швидший у базі, ніж такий самий цикл у тесті?" [ref=e212]
                  - group [ref=e213] [cursor=pointer]:
                    - generic "Чи правда, що SQL однаковий у всіх СУБД?" [ref=e214]
                  - paragraph [ref=e215]: "Пов'язані уроки: «Що таке первинний і зовнішній ключ?», «На які групи поділяються команди SQL?», «Як побудований запит SELECT?»."
                  - generic [ref=e216]: "На співбесіді. Junior: Реляційна база зберігає дані в пов’язаних таблицях, а SQL — це мова запитів до неї. Я описую, які дані потрібні, а база сама вирішує, як їх знайти. Основа однакова в PostgreSQL, MySQL і SQL Server. Middle/Senior: SQL декларативний: оптимізатор будує план виконання, тому той самий запит залежить від індексів і статистики. Схема з типами й зовнішніми ключами захищає цілісність на рівні бази. Діалекти відрізняються в деталях (LIMIT, TOP, дати, порожній рядок в Oracle), тож код під одну СУБД я перевіряю на цільовій."
                - button "Наступна стаття →" [ref=e218] [cursor=pointer]
              - generic [ref=e219]:
                - generic [ref=e220]:
                  - paragraph [ref=e221]: Перевір себе
                  - paragraph [ref=e222]: 12 питань
                  - link "Почати →" [ref=e223] [cursor=pointer]:
                    - /url: /quiz/sql?ch=sq-0
                - generic [ref=e224]:
                  - link "Картки (7)" [ref=e225] [cursor=pointer]:
                    - /url: /recall/ch/sq-0
                    - text: Картки
                    - generic [ref=e226]: (7)
                  - link "Усі питання для співбесіди з SQL" [ref=e227] [cursor=pointer]:
                    - /url: /questions/sql
                  - link "Питання і відповіді" [ref=e228] [cursor=pointer]:
                    - /url: /answers/sql
              - link "Наступна → SELECT і фільтрація" [ref=e231] [cursor=pointer]:
                - /url: /kb/sql/sq-1
                - generic [ref=e232]: Наступна →
                - generic [ref=e233]: SELECT і фільтрація
      - contentinfo [ref=e234]:
        - generic [ref=e235]:
          - generic [ref=e236]:
            - link "qa-hub" [ref=e237] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e240]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e241]:
              - link "Telegram-канал" [ref=e242] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e245] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e246]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e247]:
                - button "UA" [pressed] [ref=e248] [cursor=pointer]
                - button "EN" [ref=e249] [cursor=pointer]
          - navigation "Акаунт" [ref=e250]:
            - paragraph [ref=e251]: Акаунт
            - link "Профіль" [ref=e252] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e253] [cursor=pointer]:
              - /url: /privacy.html
  - status
```

# Test source

```ts
  1  | import { expect, test } from '../../src/fixtures';
  2  | import { numberValue } from '../../src/helpers/locators';
  3  | 
  4  | // Prod-safe: a guest's article reads and XP stay in localStorage, nothing is posted.
  5  | test.describe('knowledge base', { tag: ['@REQ-KB-01', '@prod-safe'] }, () => {
  6  |   test.beforeEach(async ({ kb }) => {
  7  |     await kb.gotoTopic('sql');
  8  |   });
  9  | 
  10 |   test('search shows results from 2 characters on', { tag: ['@REQ-KB-05'] }, async ({ kb }) => {
  11 |     await kb.search.fill('j');
  12 |     // One character never searches: wait for the debounce window by asserting state, not time.
  13 |     await expect(kb.searchResults).toHaveCount(0);
  14 | 
  15 |     await kb.search.fill('join');
  16 |     await expect(kb.searchResults).toBeVisible();
  17 |     await expect(kb.searchHits.first()).toBeVisible();
  18 |     expect(await numberValue(kb.searchResults)).toBeGreaterThan(0);
  19 |   });
  20 | 
  21 |   test('nonsense finds nothing', { tag: ['@REQ-KB-05'] }, async ({ kb }) => {
  22 |     await kb.search.fill('zzqqxx');
  23 |     await expect(kb.searchEmpty).toBeVisible();
  24 |   });
  25 | 
  26 |   test(
  27 |     'opening an article for the first time gives XP once',
  28 |     { tag: ['@REQ-KB-04'] },
  29 |     async ({ kb, shell }) => {
  30 |       const articleId = await kb.firstArticleId();
  31 |       const before = await shell.totalXp();
  32 | 
  33 |       await kb.openArticle(articleId);
  34 |       // +2 for the first read; a daily task may add more, so the check is relative.
> 35 |       await expect.poll(() => shell.totalXp()).toBeGreaterThanOrEqual(before + 2);
     |                                                ^ Error: expect(received).toBeGreaterThanOrEqual(expected)
  36 |       const afterFirst = await shell.totalXp();
  37 | 
  38 |       // Close and open again: no XP for a second read.
  39 |       await kb.closeArticle(articleId);
  40 |       await kb.openArticle(articleId);
  41 |       await expect.poll(() => shell.totalXp()).toBe(afterFirst);
  42 |     },
  43 |   );
  44 | });
  45 | 
```