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
          - paragraph [ref=e12]: Навчання
          - link "Головна" [ref=e13] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=e15] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=e17] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=e19] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=e21] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=e23] [cursor=pointer]:
            - /url: /stats
        - generic [ref=e25]:
          - paragraph [ref=e26]: Спільнота
          - link "Лідери" [ref=e27] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=e29] [cursor=pointer]:
            - /url: /games
            - generic [ref=e30]: Ігри
            - generic [ref=e31]: нове
      - generic [ref=e32]:
        - button "Допомога й відгук" [ref=e33] [cursor=pointer]
        - group "Мова" [ref=e36]:
          - button "UA" [pressed] [ref=e37] [cursor=pointer]
          - button "EN" [ref=e38] [cursor=pointer]
        - generic [ref=e39]:
          - 'link "Гість: Профіль" [ref=e40] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e41]: Г
            - generic [ref=e42]: Гість
          - link "Увійти" [ref=e44] [cursor=pointer]:
            - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
    - generic [ref=e47]:
      - banner [ref=e49]:
        - generic [ref=e50]:
          - paragraph [ref=e51]: qa-hub / База знань
          - generic [ref=e52]:
            - 'button "Вигляд: тема й доступність" [ref=e53] [cursor=pointer]'
            - link "Увійти" [ref=e57] [cursor=pointer]:
              - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
        - paragraph [ref=e58]:
          - generic [ref=e59]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e60]:
            - link "Увійти" [ref=e61] [cursor=pointer]:
              - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
            - text: ·
            - link "Створити акаунт" [ref=e62] [cursor=pointer]:
              - /url: /register?next=%2Fkb%2Fsql%2Fsq-0
      - main [ref=e64]:
        - generic [ref=e65]:
          - searchbox "Пошук" [ref=e71]
          - generic [ref=e72]:
            - navigation "Розділи бази знань" [ref=e73]:
              - generic [aria-hidden] [ref=e74]: Розділи бази знань
              - group [ref=e75]:
                - generic "Playwright" [ref=e76] [cursor=pointer]
              - group [ref=e77]:
                - generic "Cypress" [ref=e78] [cursor=pointer]
              - group [ref=e79]:
                - generic "TypeScript" [ref=e80] [cursor=pointer]
              - group [ref=e81]:
                - generic "QA Fundamentals" [ref=e82] [cursor=pointer]
              - group [ref=e83]:
                - generic "SQL" [ref=e84] [cursor=pointer]
                - link "Основи баз даних" [ref=e85] [cursor=pointer]:
                  - /url: /kb/sql/sq-0
                - link "SELECT і фільтрація" [ref=e86] [cursor=pointer]:
                  - /url: /kb/sql/sq-1
                - link "Агрегація" [ref=e87] [cursor=pointer]:
                  - /url: /kb/sql/sq-2
                - link "JOIN" [ref=e88] [cursor=pointer]:
                  - /url: /kb/sql/sq-3
                - link "Підзапити, CTE, множини" [ref=e89] [cursor=pointer]:
                  - /url: /kb/sql/sq-4
                - link "Зміна даних і транзакції" [ref=e90] [cursor=pointer]:
                  - /url: /kb/sql/sq-5
                - link "Структура бази" [ref=e91] [cursor=pointer]:
                  - /url: /kb/sql/sq-6
                - link "Віконні функції" [ref=e92] [cursor=pointer]:
                  - /url: /kb/sql/sq-7
                - link "SQL у роботі QA" [ref=e93] [cursor=pointer]:
                  - /url: /kb/sql/sq-8
                - link "Задачі зі співбесід" [ref=e94] [cursor=pointer]:
                  - /url: /kb/sql/sq-9
              - group [ref=e95]:
                - generic "API" [ref=e96] [cursor=pointer]
              - button "Ще 14 тем" [ref=e97] [cursor=pointer]
            - generic [ref=e99]:
              - generic [ref=e100]:
                - heading "Основи баз даних" [level=1] [ref=e101]
                - paragraph [ref=e102]: таблиці, ключі, типи, NULL
                - paragraph [ref=e103]:
                  - text: 7 статей ·
                  - generic [ref=e104]: тести 0/12
                  - text: ·
                  - link "перевір себе ›" [ref=e105] [cursor=pointer]:
                    - /url: /quiz/sql?ch=sq-0
              - group "Статті розділу" [ref=e106]:
                - 'button "01: Стаття 1: Що таке реляційна база даних і що таке SQL?" [pressed] [ref=e107] [cursor=pointer]': "01"
                - 'button "02: Стаття 2: Що таке первинний і зовнішній ключ?" [ref=e108] [cursor=pointer]': "02"
                - 'button "03: Стаття 3: Які типи даних QA варто знати?" [ref=e109] [cursor=pointer]': "03"
                - 'button "04: Стаття 4: Що таке NULL і чим він відрізняється від 0 і порожнього рядка?" [ref=e110] [cursor=pointer]': "04"
                - 'button "05: Стаття 5: На які групи поділяються команди SQL?" [ref=e111] [cursor=pointer]': "05"
                - 'button "06: Стаття 6: Навіщо QA знати SQL?" [ref=e112] [cursor=pointer]': "06"
                - 'button "07: Стаття 7: Зв’язки між таблицями і нормалізація" [ref=e113] [cursor=pointer]': "07"
                - 'button "Усі: Розгорнути всі" [ref=e114] [cursor=pointer]': Усі
              - group [ref=e116]:
                - generic "Що таке реляційна база даних і що таке SQL? Junior" [active] [ref=e117]:
                  - heading "Що таке реляційна база даних і що таке SQL?" [level=2] [ref=e118]
                  - generic [ref=e119]: Junior
                - generic [ref=e120]:
                  - paragraph [ref=e121]: "Реляційна база зберігає дані в пов'язаних таблицях із заздалегідь заданою схемою, а SQL — декларативна мова запитів до неї. У запиті описують потрібний результат, а як його знайти, вирішує оптимізатор (наприклад, через індекс). Основа SQL однакова в різних СУБД (SELECT, JOIN, GROUP BY), але діалекти відрізняються деталями: обмеження рядків, функції дат, порожній рядок в Oracle."
                  - figure [ref=e122]:
                    - paragraph [ref=e123]: SQL · Основи
                    - paragraph [ref=e124]: У таблиці три мільйони транзакцій, а потрібні п’ять останніх невдалих. Як їх отримати без циклу?
                  - paragraph [ref=e125]: QA перевіряє, чи невдалі платежі потрапляють у журнал. У базі три мільйони транзакцій, а дивитися треба на п’ять останніх зі статусом FAILED. Можна вивантажити все й відфільтрувати в коді, а можна одним запитом попросити в бази саме це. Цей урок пояснює, з чого складається реляційна база, чому SQL описує результат, а не кроки, і де закінчується «однаковість» SQL у різних СУБД.
                  - paragraph [ref=e126]:
                    - text: "Як це працює і чому так. Реляційна база зберігає дані в таблицях (формально це відношення, relation). Рядок — це один запис: користувач, рахунок, транзакція. Стовпець — це властивість із фіксованим типом. Схема (набір таблиць, типів і обмежень) задана заздалегідь, і база сама відхиляє те, що їй суперечить: текст у числовому полі, рядок, який посилається на неіснуючий запис. Таблиці пов’язані ключами:"
                    - code [ref=e127]: accounts.user_id
                    - text: вказує на
                    - code [ref=e128]: users.id
                    - text: ", тож кожен факт лежить в одному місці, і копій, які могли б розійтися, немає."
                  - paragraph [ref=e129]: Дві таблиці, пов’язані ключем
                  - figure [ref=e130]:
                    - generic [ref=e131]:
                      - table "Таблиця" [ref=e132]:
                        - caption [ref=e133]: users
                        - rowgroup [ref=e134]:
                          - row [ref=e135]:
                            - columnheader "id" [ref=e136]
                            - columnheader "email" [ref=e137]
                        - rowgroup [ref=e138]:
                          - row [ref=e139]:
                            - cell "1" [ref=e140]
                            - cell "anna@test.com" [ref=e141]
                          - row [ref=e142]:
                            - cell "2" [ref=e143]
                            - cell "ivan@test.com" [ref=e144]
                      - table "Таблиця" [ref=e145]:
                        - caption [ref=e146]: accounts
                        - rowgroup [ref=e147]:
                          - row [ref=e148]:
                            - columnheader "id" [ref=e149]
                            - columnheader "user_id" [ref=e150]
                            - columnheader "balance" [ref=e151]
                        - rowgroup [ref=e152]:
                          - row [ref=e153]:
                            - cell "10" [ref=e154]
                            - cell "1" [ref=e155]
                            - cell "100.00" [ref=e156]
                          - row [ref=e157]:
                            - cell "11" [ref=e158]
                            - cell "1" [ref=e159]
                            - cell "5.50" [ref=e160]
                          - row [ref=e161]:
                            - cell "12" [ref=e162]
                            - cell "2" [ref=e163]
                            - cell "0.00" [ref=e164]
                    - generic [ref=e165]:
                      - text: Схема 1. Рахунки 10 і 11 належать користувачу 1, рахунок 12 користувачу 2. Email зберігається один раз, у
                      - code [ref=e166]: users
                      - text: .
                  - paragraph [ref=e167]: "SQL декларативний. У запиті описують, який результат потрібен: з якої таблиці, за якою умовою, у якому порядку. Як його знайти, вирішує СУБД: оптимізатор будує план, наприклад, використовує індекс замість повного перегляду таблиці. Тому той самий запит може працювати за мілісекунди чи за хвилини залежно від індексів і статистики, а результат від цього не змінюється."
                  - paragraph [ref=e168]: "Приклад: від циклу до запиту. Імперативний підхід тягне в застосунок усі три мільйони рядків:"
                  - region "Код" [ref=e169]:
                    - code [ref=e170]: "// імперативно: тягнемо все й фільтруємо самі const all = await db.query('SELECT * FROM transactions'); const failed = all .filter((r) => r.status === 'FAILED') .sort((a, b) => b.created_at - a.created_at) .slice(0, 5);"
                  - paragraph [ref=e171]: "Вузьке місце тут мережа й пам’ять: фільтрація, сортування й обрізання відбуваються після передачі всіх даних. Декларативний запис віддає ту саму роботу базі, яка має індекси й працює поряд із даними:"
                  - region "Код" [ref=e172]:
                    - code [ref=e173]: "-- декларативно: описуємо результат SELECT id, amount, created_at FROM transactions WHERE status = 'FAILED' ORDER BY created_at DESC LIMIT 5;"
                  - paragraph [ref=e174]: "Клієнт отримує п’ять рядків замість трьох мільйонів. Для QA це ще й спосіб перевірити тестові дані, не тягнучи все в автотест: запит можна виконати в клієнті бази (psql, DBeaver, DataGrip) за хвилину."
                  - paragraph [ref=e175]: Два способи отримати п’ять рядків
                  - figure "Схема 2. Обидва підходи дають однаковий результат. Різниця в тому, хто виконує роботу й скільки даних їде мережею." [ref=e176]:
                    - generic [ref=e177]:
                      - generic [ref=e178]:
                        - generic [ref=e179]: Імперативно
                        - paragraph [ref=e180]: Цикл у коді
                        - paragraph [ref=e181]: Вивантажити все, відфільтрувати, відсортувати, обрізати. Багато даних у мережі, багато коду.
                      - generic [ref=e182]:
                        - generic [ref=e183]: Декларативно
                        - paragraph [ref=e184]: Один SQL-запит
                        - paragraph [ref=e185]: Описати результат. План і доступ до даних вибирає база, клієнт отримує лише потрібне.
                  - paragraph [ref=e187]: "Межі й діалекти. SQL — це стандарт (ISO/IEC 9075), але кожна СУБД додає свій діалект. Основа однакова: SELECT, JOIN, GROUP BY. Відрізняються деталі, і на співбесіді про них можуть спитати:"
                  - region "Код" [ref=e188]:
                    - code [ref=e189]: "-- PostgreSQL, MySQL SELECT id FROM transactions ORDER BY id LIMIT 5; -- SQL Server SELECT TOP 5 id FROM transactions ORDER BY id; -- стандартний запис (PostgreSQL, Oracle 12c+; SQL Server лише з ORDER BY … OFFSET 0 ROWS) SELECT id FROM transactions ORDER BY id FETCH FIRST 5 ROWS ONLY;"
                  - paragraph [ref=e190]:
                    - text: "Інші відмінності: функції дат, типи ("
                    - code [ref=e191]: JSONB
                    - text: "є у PostgreSQL), лапки для імен, поведінка порожнього рядка (Oracle вважає його NULL). Приклади в цьому курсі подано для PostgreSQL. Реляційна модель не єдина: документні сховища (MongoDB) і сховища «ключ-значення» краще підходять, коли схема часто змінюється або зв’язків майже немає, але за гарантіями цілісності й транзакціями реляційні бази поки лишаються основою для фінансових даних. PostgreSQL до того ж вміє зберігати гнучкі документи в"
                    - code [ref=e192]: JSONB
                    - text: .
                  - paragraph [ref=e193]: Типові помилки.
                  - list [ref=e194]:
                    - listitem [ref=e195]: "Думати, що SQL виконується зверху вниз у порядку написання: фактичний порядок інший (є окремий урок)."
                    - listitem [ref=e196]:
                      - text: "Переносити синтаксис одного діалекту в інший без перевірки:"
                      - code [ref=e197]: LIMIT
                      - text: не працює в SQL Server,
                      - code [ref=e198]: TOP
                      - text: не працює в PostgreSQL.
                    - listitem [ref=e199]: Вивантажувати таблицю в код для фільтрації замість запиту.
                    - listitem [ref=e200]: "Вважати базу «просто сховищем»: вона сама перевіряє типи, унікальність і зв’язки."
                    - listitem [ref=e201]: Запускати у спільному середовищі запит, не знаючи, чи він лише читає.
                  - paragraph [ref=e202]: Перевір себе
                  - group [ref=e203] [cursor=pointer]:
                    - generic "Чому запит із WHERE і ORDER BY швидший у базі, ніж такий самий цикл у тесті?" [ref=e204]
                  - group [ref=e205] [cursor=pointer]:
                    - generic "Чи правда, що SQL однаковий у всіх СУБД?" [ref=e206]
                  - paragraph [ref=e207]: "Пов'язані уроки: «Що таке первинний і зовнішній ключ?», «На які групи поділяються команди SQL?», «Як побудований запит SELECT?»."
                  - generic [ref=e208]: "На співбесіді. Junior: Реляційна база зберігає дані в пов’язаних таблицях, а SQL — це мова запитів до неї. Я описую, які дані потрібні, а база сама вирішує, як їх знайти. Основа однакова в PostgreSQL, MySQL і SQL Server. Middle/Senior: SQL декларативний: оптимізатор будує план виконання, тому той самий запит залежить від індексів і статистики. Схема з типами й зовнішніми ключами захищає цілісність на рівні бази. Діалекти відрізняються в деталях (LIMIT, TOP, дати, порожній рядок в Oracle), тож код під одну СУБД я перевіряю на цільовій."
                - button "Наступна стаття →" [ref=e210] [cursor=pointer]
              - generic [ref=e211]:
                - generic [ref=e212]:
                  - paragraph [ref=e213]: Перевір себе
                  - paragraph [ref=e214]: 12 питань
                  - link "Почати →" [ref=e215] [cursor=pointer]:
                    - /url: /quiz/sql?ch=sq-0
                - generic [ref=e216]:
                  - link "Картки (7)" [ref=e217] [cursor=pointer]:
                    - /url: /recall/ch/sq-0
                    - text: Картки
                    - generic [ref=e218]: (7)
                  - link "Усі питання для співбесіди з SQL" [ref=e219] [cursor=pointer]:
                    - /url: /questions/sql
                  - link "Питання і відповіді" [ref=e220] [cursor=pointer]:
                    - /url: /answers/sql
              - link "Наступна → SELECT і фільтрація" [ref=e223] [cursor=pointer]:
                - /url: /kb/sql/sq-1
                - generic [ref=e224]: Наступна →
                - generic [ref=e225]: SELECT і фільтрація
      - contentinfo [ref=e226]:
        - generic [ref=e227]:
          - generic [ref=e228]:
            - link "qa-hub" [ref=e229] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e232]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e233]:
              - link "Telegram-канал" [ref=e234] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e237] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e238]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e239]:
                - button "UA" [pressed] [ref=e240] [cursor=pointer]
                - button "EN" [ref=e241] [cursor=pointer]
          - navigation "Акаунт" [ref=e242]:
            - paragraph [ref=e243]: Акаунт
            - link "Профіль" [ref=e244] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e245] [cursor=pointer]:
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