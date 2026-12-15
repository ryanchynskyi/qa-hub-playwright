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
            - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
    - generic [ref=e56]:
      - banner [ref=e58]:
        - generic [ref=e59]:
          - paragraph [ref=e60]: qa-hub / База знань
          - generic [ref=e61]:
            - 'button "Вигляд: тема й доступність" [ref=e62] [cursor=pointer]'
            - link "Увійти" [ref=e66] [cursor=pointer]:
              - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
        - paragraph [ref=e67]:
          - generic [ref=e68]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e69]:
            - link "Увійти" [ref=e70] [cursor=pointer]:
              - /url: /login?next=%2Fkb%2Fsql%2Fsq-0
            - text: ·
            - link "Створити акаунт" [ref=e71] [cursor=pointer]:
              - /url: /register?next=%2Fkb%2Fsql%2Fsq-0
      - main [ref=e73]:
        - generic [ref=e74]:
          - searchbox "Пошук" [ref=e80]
          - generic [ref=e81]:
            - navigation "Розділи бази знань" [ref=e82]:
              - generic [aria-hidden] [ref=e83]: Розділи бази знань
              - group [ref=e84]:
                - generic "Playwright" [ref=e85] [cursor=pointer]
              - group [ref=e86]:
                - generic "Cypress" [ref=e87] [cursor=pointer]
              - group [ref=e88]:
                - generic "TypeScript" [ref=e89] [cursor=pointer]
              - group [ref=e90]:
                - generic "QA Fundamentals" [ref=e91] [cursor=pointer]
              - group [ref=e92]:
                - generic "SQL" [ref=e93] [cursor=pointer]
                - link "Основи баз даних" [ref=e94] [cursor=pointer]:
                  - /url: /kb/sql/sq-0
                - link "SELECT і фільтрація" [ref=e95] [cursor=pointer]:
                  - /url: /kb/sql/sq-1
                - link "Агрегація" [ref=e96] [cursor=pointer]:
                  - /url: /kb/sql/sq-2
                - link "JOIN" [ref=e97] [cursor=pointer]:
                  - /url: /kb/sql/sq-3
                - link "Підзапити, CTE, множини" [ref=e98] [cursor=pointer]:
                  - /url: /kb/sql/sq-4
                - link "Зміна даних і транзакції" [ref=e99] [cursor=pointer]:
                  - /url: /kb/sql/sq-5
                - link "Структура бази" [ref=e100] [cursor=pointer]:
                  - /url: /kb/sql/sq-6
                - link "Віконні функції" [ref=e101] [cursor=pointer]:
                  - /url: /kb/sql/sq-7
                - link "SQL у роботі QA" [ref=e102] [cursor=pointer]:
                  - /url: /kb/sql/sq-8
                - link "Задачі зі співбесід" [ref=e103] [cursor=pointer]:
                  - /url: /kb/sql/sq-9
              - group [ref=e104]:
                - generic "API" [ref=e105] [cursor=pointer]
              - button "Ще 14 тем" [ref=e106] [cursor=pointer]
            - generic [ref=e108]:
              - generic [ref=e109]:
                - heading "Основи баз даних" [level=1] [ref=e110]
                - paragraph [ref=e111]: таблиці, ключі, типи, NULL
                - paragraph [ref=e112]:
                  - text: 7 статей ·
                  - generic [ref=e113]: тести 0/17
                  - text: ·
                  - link "перевір себе ›" [ref=e114] [cursor=pointer]:
                    - /url: /quiz/sql?ch=sq-0
              - group "Статті розділу" [ref=e115]:
                - 'button "01: Стаття 1: Що таке реляційна база даних і що таке SQL?" [pressed] [ref=e116] [cursor=pointer]': "01"
                - 'button "02: Стаття 2: Що таке первинний і зовнішній ключ?" [ref=e117] [cursor=pointer]': "02"
                - 'button "03: Стаття 3: Які типи даних QA варто знати?" [ref=e118] [cursor=pointer]': "03"
                - 'button "04: Стаття 4: Що таке NULL і чим він відрізняється від 0 і порожнього рядка?" [ref=e119] [cursor=pointer]': "04"
                - 'button "05: Стаття 5: На які групи поділяються команди SQL?" [ref=e120] [cursor=pointer]': "05"
                - 'button "06: Стаття 6: Навіщо QA знати SQL?" [ref=e121] [cursor=pointer]': "06"
                - 'button "07: Стаття 7: Зв’язки між таблицями і нормалізація" [ref=e122] [cursor=pointer]': "07"
                - 'button "Усі: Розгорнути всі" [ref=e123] [cursor=pointer]': Усі
              - group [ref=e125]:
                - generic "Що таке реляційна база даних і що таке SQL? Junior" [active] [ref=e126]:
                  - heading "Що таке реляційна база даних і що таке SQL?" [level=2] [ref=e127]
                  - generic [ref=e128]: Junior
                - generic [ref=e129]:
                  - paragraph [ref=e130]: "Реляційна база зберігає дані в пов'язаних таблицях із заздалегідь заданою схемою, а SQL — декларативна мова запитів до неї. У запиті описують потрібний результат, а як його знайти, вирішує оптимізатор (наприклад, через індекс). Основа SQL однакова в різних СУБД (SELECT, JOIN, GROUP BY), але діалекти відрізняються деталями: обмеження рядків, функції дат, порожній рядок в Oracle."
                  - figure [ref=e131]:
                    - paragraph [ref=e132]: SQL · Основи
                    - paragraph [ref=e133]: У таблиці три мільйони транзакцій, а потрібні п’ять останніх невдалих. Як їх отримати без циклу?
                  - paragraph [ref=e134]: QA перевіряє, чи невдалі платежі потрапляють у журнал. У базі три мільйони транзакцій, а дивитися треба на п’ять останніх зі статусом FAILED. Можна вивантажити все й відфільтрувати в коді, а можна одним запитом попросити в бази саме це. Цей урок пояснює, з чого складається реляційна база, чому SQL описує результат, а не кроки, і де закінчується «однаковість» SQL у різних СУБД.
                  - heading "Як це працює і чому так" [level=3] [ref=e135]
                  - paragraph [ref=e136]:
                    - text: "Реляційна база зберігає дані в таблицях (формально це відношення, relation). Рядок — це один запис: користувач, рахунок, транзакція. Стовпець — це властивість із фіксованим типом. Схема (набір таблиць, типів і обмежень) задана заздалегідь, і база сама відхиляє те, що їй суперечить: текст у числовому полі, рядок, який посилається на неіснуючий запис. Таблиці пов’язані ключами:"
                    - code [ref=e137]: accounts.user_id
                    - text: вказує на
                    - code [ref=e138]: users.id
                    - text: ", тож кожен факт лежить в одному місці, і копій, які могли б розійтися, немає."
                  - paragraph [ref=e139]: Дві таблиці, пов’язані ключем
                  - figure [ref=e140]:
                    - generic [ref=e141]:
                      - table "Таблиця" [ref=e142]:
                        - caption [ref=e143]: users
                        - rowgroup [ref=e144]:
                          - row [ref=e145]:
                            - columnheader "id" [ref=e146]
                            - columnheader "email" [ref=e147]
                        - rowgroup [ref=e148]:
                          - row [ref=e149]:
                            - cell "1" [ref=e150]
                            - cell "anna@test.com" [ref=e151]
                          - row [ref=e152]:
                            - cell "2" [ref=e153]
                            - cell "ivan@test.com" [ref=e154]
                      - table "Таблиця" [ref=e155]:
                        - caption [ref=e156]: accounts
                        - rowgroup [ref=e157]:
                          - row [ref=e158]:
                            - columnheader "id" [ref=e159]
                            - columnheader "user_id" [ref=e160]
                            - columnheader "balance" [ref=e161]
                        - rowgroup [ref=e162]:
                          - row [ref=e163]:
                            - cell "10" [ref=e164]
                            - cell "1" [ref=e165]
                            - cell "100.00" [ref=e166]
                          - row [ref=e167]:
                            - cell "11" [ref=e168]
                            - cell "1" [ref=e169]
                            - cell "5.50" [ref=e170]
                          - row [ref=e171]:
                            - cell "12" [ref=e172]
                            - cell "2" [ref=e173]
                            - cell "0.00" [ref=e174]
                    - generic [ref=e175]:
                      - text: Схема 1. Рахунки 10 і 11 належать користувачу 1, рахунок 12 користувачу 2. Email зберігається один раз, у
                      - code [ref=e176]: users
                      - text: .
                  - heading "SQL декларативний" [level=3] [ref=e177]
                  - paragraph [ref=e178]: "У запиті описують, який результат потрібен: з якої таблиці, за якою умовою, у якому порядку. Як його знайти, вирішує СУБД: оптимізатор будує план, наприклад, використовує індекс замість повного перегляду таблиці. Тому той самий запит може працювати за мілісекунди чи за хвилини залежно від індексів і статистики, а результат від цього не змінюється."
                  - 'heading "Приклад: від циклу до запиту" [level=3] [ref=e179]'
                  - paragraph [ref=e180]: "Імперативний підхід тягне в застосунок усі три мільйони рядків:"
                  - region "Код" [ref=e181]:
                    - code [ref=e182]: "// імперативно: тягнемо все й фільтруємо самі const all = await db.query('SELECT * FROM transactions'); const failed = all .filter((r) => r.status === 'FAILED') .sort((a, b) => b.created_at - a.created_at) .slice(0, 5);"
                  - paragraph [ref=e183]: "Вузьке місце тут мережа й пам’ять: фільтрація, сортування й обрізання відбуваються після передачі всіх даних. Декларативний запис віддає ту саму роботу базі, яка має індекси й працює поряд із даними:"
                  - region "Код" [ref=e184]:
                    - code [ref=e185]: "-- декларативно: описуємо результат SELECT id, amount, created_at FROM transactions WHERE status = 'FAILED' ORDER BY created_at DESC LIMIT 5;"
                  - paragraph [ref=e186]: "Клієнт отримує п’ять рядків замість трьох мільйонів. Для QA це ще й спосіб перевірити тестові дані, не тягнучи все в автотест: запит можна виконати в клієнті бази (psql, DBeaver, DataGrip) за хвилину."
                  - paragraph [ref=e187]: Два способи отримати п’ять рядків
                  - figure "Схема 2. Обидва підходи дають однаковий результат. Різниця в тому, хто виконує роботу й скільки даних їде мережею." [ref=e188]:
                    - generic [ref=e189]:
                      - generic [ref=e190]:
                        - generic [ref=e191]: Імперативно
                        - paragraph [ref=e192]: Цикл у коді
                        - paragraph [ref=e193]: Вивантажити все, відфільтрувати, відсортувати, обрізати. Багато даних у мережі, багато коду.
                      - generic [ref=e194]:
                        - generic [ref=e195]: Декларативно
                        - paragraph [ref=e196]: Один SQL-запит
                        - paragraph [ref=e197]: Описати результат. План і доступ до даних вибирає база, клієнт отримує лише потрібне.
                  - heading "Межі й діалекти" [level=3] [ref=e199]
                  - paragraph [ref=e200]: "SQL — це стандарт (ISO/IEC 9075), але кожна СУБД додає свій діалект. Основа однакова: SELECT, JOIN, GROUP BY. Відрізняються деталі, і на співбесіді про них можуть спитати:"
                  - region "Код" [ref=e201]:
                    - code [ref=e202]: "-- PostgreSQL, MySQL SELECT id FROM transactions ORDER BY id LIMIT 5; -- SQL Server SELECT TOP 5 id FROM transactions ORDER BY id; -- стандартний запис (PostgreSQL, Oracle 12c+; SQL Server лише з ORDER BY … OFFSET 0 ROWS) SELECT id FROM transactions ORDER BY id FETCH FIRST 5 ROWS ONLY;"
                  - paragraph [ref=e203]:
                    - text: "Інші відмінності: функції дат, типи ("
                    - code [ref=e204]: JSONB
                    - text: "є у PostgreSQL), лапки для імен, поведінка порожнього рядка (Oracle вважає його NULL). Приклади в цьому курсі подано для PostgreSQL. Реляційна модель не єдина: документні сховища (MongoDB) і сховища «ключ-значення» краще підходять, коли схема часто змінюється або зв’язків майже немає, але за гарантіями цілісності й транзакціями реляційні бази поки лишаються основою для фінансових даних. PostgreSQL до того ж вміє зберігати гнучкі документи в"
                    - code [ref=e205]: JSONB
                    - text: .
                  - heading "Типові помилки" [level=3] [ref=e206]
                  - list [ref=e207]:
                    - listitem [ref=e208]: "Думати, що SQL виконується зверху вниз у порядку написання: фактичний порядок інший (є окремий урок)."
                    - listitem [ref=e209]:
                      - text: "Переносити синтаксис одного діалекту в інший без перевірки:"
                      - code [ref=e210]: LIMIT
                      - text: не працює в SQL Server,
                      - code [ref=e211]: TOP
                      - text: не працює в PostgreSQL.
                    - listitem [ref=e212]: Вивантажувати таблицю в код для фільтрації замість запиту.
                    - listitem [ref=e213]: "Вважати базу «просто сховищем»: вона сама перевіряє типи, унікальність і зв’язки."
                    - listitem [ref=e214]: Запускати у спільному середовищі запит, не знаючи, чи він лише читає.
                  - paragraph [ref=e215]: Перевір себе
                  - group [ref=e216] [cursor=pointer]:
                    - generic "Чому запит із WHERE і ORDER BY швидший у базі, ніж такий самий цикл у тесті?" [ref=e217]
                  - group [ref=e218] [cursor=pointer]:
                    - generic "Чи правда, що SQL однаковий у всіх СУБД?" [ref=e219]
                  - paragraph [ref=e220]:
                    - text: "Пов'язані уроки: «"
                    - link "Що таке первинний і зовнішній ключ?" [ref=e221] [cursor=pointer]:
                      - /url: /kb/sql/sq-0/1/
                    - text: », «
                    - link "На які групи поділяються команди SQL?" [ref=e222] [cursor=pointer]:
                      - /url: /kb/sql/sq-0/4/
                    - text: », «
                    - link "Як побудований запит SELECT?" [ref=e223] [cursor=pointer]:
                      - /url: /kb/sql/sq-1/0/
                    - text: ».
                  - generic [ref=e224]: "На співбесіді. Junior: Реляційна база зберігає дані в пов’язаних таблицях, а SQL — це мова запитів до неї. Я описую, які дані потрібні, а база сама вирішує, як їх знайти. Основа однакова в PostgreSQL, MySQL і SQL Server. Middle/Senior: SQL декларативний: оптимізатор будує план виконання, тому той самий запит залежить від індексів і статистики. Схема з типами й зовнішніми ключами захищає цілісність на рівні бази. Діалекти відрізняються в деталях (LIMIT, TOP, дати, порожній рядок в Oracle), тож код під одну СУБД я перевіряю на цільовій."
                - button "Наступна стаття →" [ref=e226] [cursor=pointer]
              - generic [ref=e227]:
                - generic [ref=e228]:
                  - paragraph [ref=e229]: Перевір себе
                  - paragraph [ref=e230]: 17 питань
                  - link "Почати →" [ref=e231] [cursor=pointer]:
                    - /url: /quiz/sql?ch=sq-0
                - region "Напиши свій запит" [ref=e232]:
                  - generic [ref=e233]:
                    - paragraph [ref=e234]: SQL-ПРАКТИКА
                    - heading "Напиши свій запит" [level=3] [ref=e235]
                    - paragraph [ref=e236]: 14 задач у справжній PostgreSQL, просто в браузері.
                  - link "До задач" [ref=e237] [cursor=pointer]:
                    - /url: /sql
                    - generic [aria-hidden] [ref=e239]: →
                - generic [ref=e240]:
                  - link "Картки (7)" [ref=e241] [cursor=pointer]:
                    - /url: /recall/ch/sq-0
                    - text: Картки
                    - generic [ref=e242]: (7)
                  - link "Усі питання для співбесіди з SQL" [ref=e243] [cursor=pointer]:
                    - /url: /questions/sql
                  - link "Питання і відповіді" [ref=e244] [cursor=pointer]:
                    - /url: /answers/sql
              - link "Наступна → SELECT і фільтрація" [ref=e247] [cursor=pointer]:
                - /url: /kb/sql/sq-1
                - generic [ref=e248]: Наступна →
                - generic [ref=e249]: SELECT і фільтрація
      - contentinfo [ref=e250]:
        - generic [ref=e251]:
          - generic [ref=e252]:
            - link "qa-hub" [ref=e253] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e261]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e262]:
              - link "Telegram-канал" [ref=e263] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e266] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e267]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e268]:
                - button "UA" [pressed] [ref=e269] [cursor=pointer]
                - button "EN" [ref=e270] [cursor=pointer]
          - navigation "Акаунт" [ref=e271]:
            - paragraph [ref=e272]: Акаунт
            - link "Профіль" [ref=e273] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e274] [cursor=pointer]:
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