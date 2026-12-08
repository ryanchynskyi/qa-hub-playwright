# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/plan.spec.ts >> PLAN-04 dashboard plan state and /plan >> tasks per day persist across a reload
- Location: tests/e2e/plan.spec.ts:116:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('plan-tasks')
Expected: "3"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByTestId('plan-tasks') with timeout 5000ms
  - waiting for getByTestId('plan-tasks')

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
    - button "AI скоро"
  - button "Підтримати автора"
  - button "Допомога й відгук"
  - group "Мова":
    - button "UA" [pressed]
    - button "EN"
  - 'link "PW Tester: Профіль"':
    - /url: /profile
    - text: PW Tester pw-18de7e5f@example.test
  - button "Вийти"
- banner:
  - paragraph:
    - link "Назад":
      - /url: /dash
    - text: qa-hub /
    - link "Головна":
      - /url: /dash
    - text: / План до 11.12
  - 'button "Вигляд: тема й доступність"'
- main:
  - paragraph: До співбесіди
  - heading "3 дні" [level=1]
  - paragraph: Хвилин на день
  - group "Хвилин на день":
    - button "15 хв" [pressed]
    - button "30 хв"
    - button "1 год"
  - text: 1 питання ≈ 1 хвилина вт 08.12 · сьогодні Playwright
  - link "Тест 15 питань":
    - /url: /plan/day?d=2026-12-08
  - link "Картки 3 картки":
    - /url: /plan/day?d=2026-12-08&step=cards
  - link "ср 09.12 Playwright 15 питань · 3":
    - /url: /plan/day?d=2026-12-09
  - link "чт 10.12 Повтор помилок ФІНІШ 15 хв":
    - /url: /plan/day?d=2026-12-10
  - text: пт 11.12 Співбесіда QA Engineer · Middle
  - heading "Як склали план" [level=2]
  - paragraph: За 15 хв на день встигнемо ~30 з 183 нових і помилкових питань. Дні йдуть по темах, найслабші першими.
  - paragraph: Картки — окремий крок, ~3 хв. День зараховано після тесту.
  - paragraph: Розділи в плані · найслабші теми першими питань
  - text: "Архітектура і ізоляція Playwright 1 Browser, Context, Page Playwright 2 Локатори Playwright 5 Auto-waiting і web-first асерти Playwright 6 Фікстури й структура тестів Playwright 4 Мережа: route і моки Playwright 3"
  - button "ще 4 розділи · 9 питань +"
  - paragraph: "Ще 2 розділи відкладаємо: на них часу не вистачить."
  - heading "Відкладаємо · на них часу не вистачить" [level=2]
  - text: "Взаємодія: дії, вкладки, фрейми, файли, діалоги Емуляція і середовище"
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
  23  | }
  24  | 
  25  | test.describe('PLAN-04 dashboard plan state and /plan', () => {
  26  |   test(
  27  |     'the dashboard in plan state: days and ticker',
  28  |     { tag: ['@REQ-PLAN-04'] },
  29  |     async ({ authedPage, user, api, catalog, dashboard }) => {
  30  |       // 1. Arrange an interview for today+3 and open /dash
  31  |       await arrange(api, user.token, catalog);
  32  |       const { days } = await api.plan(user.token);
  33  |       await dashboard.goto();
  34  |       await expect(dashboard.root).toHaveAttribute('data-state', 'plan');
  35  |       await expect(dashboard.tickerItems.nth(0)).toHaveAttribute('data-key', 'interview');
  36  |       await expect(dashboard.tickerItems.nth(1)).toHaveAttribute('data-key', 'days');
  37  |       await expect(dashboard.days).toHaveAttribute('data-value', '3');
  38  |       expect(days.map((d) => d.date)).toEqual([localDate(0), localDate(1), localDate(2)]);
  39  |       for (const day of days)
  40  |         await expect(dashboard.day(day.date)).toHaveAttribute('data-state', 'todo');
  41  |       // the interview day itself is not a block
  42  |       await expect(dashboard.day(localDate(3))).toHaveCount(0);
  43  |       await expect(dashboard.day(days[0]!.date)).toHaveAttribute('aria-current', 'date');
  44  |       await expect(dashboard.day(days[1]!.date)).not.toHaveAttribute('aria-current', 'date');
  45  |       // the last block is the «Фініш» day: no topics in the plan
  46  |       expect(days.at(-1)!.topicIds).toEqual([]);
  47  |       await expect(authedPage).toHaveURL(/\/dash$/);
  48  |     },
  49  |   );
  50  | 
  51  |   test(
  52  |     '/plan lists the days with today first and the finish day last',
  53  |     { tag: ['@REQ-PLAN-04'] },
  54  |     async ({ authedPage, user, api, catalog, plan }) => {
  55  |       // 1. Arrange the same interview and open /plan
  56  |       const interview = await arrange(api, user.token, catalog);
  57  |       const { days } = await api.plan(user.token);
  58  |       await plan.goto();
  59  |       expect(await plan.dayKeys()).toEqual(days.map((d) => d.date));
  60  |       await expect(plan.dayList.first()).toHaveAttribute('data-today', 'true');
  61  |       await expect(plan.dayList.last()).not.toHaveAttribute('data-today', 'true');
  62  |       // the other regular days show their cards; the finish day has none
  63  |       await expect(plan.dayCards(days[1]!.date)).toHaveAttribute(
  64  |         'data-value',
  65  |         String(days[1]!.cards.size),
  66  |       );
  67  |       await expect(plan.dayCards(days.at(-1)!.date)).toHaveCount(0);
  68  |       // the interview day is its own tile, not a day of the list
  69  |       await expect(plan.interview).toHaveAttribute('data-key', interview.date);
  70  |       await expect(plan.dayList).toHaveCount(days.length);
  71  |       await expect(authedPage).toHaveURL(/\/plan$/);
  72  |     },
  73  |   );
  74  | 
  75  |   test(
  76  |     'the plan explainer is hidden for good after OK',
  77  |     { tag: ['@REQ-PLAN-04'] },
  78  |     async ({ authedPage, user, api, catalog, dashboard }) => {
  79  |       // 1. Arrange the interview, open /dash
  80  |       await arrange(api, user.token, catalog);
  81  |       await dashboard.goto();
  82  |       await expect(dashboard.planHow).toBeVisible();
  83  | 
  84  |       // 2. Click OK, then reload
  85  |       await dashboard.planHowOk.click();
  86  |       await expect(dashboard.planHow).toHaveCount(0);
  87  |       await authedPage.reload();
  88  |       await expect(dashboard.root).toHaveAttribute('data-state', 'plan');
  89  |       await expect(dashboard.planHow).toHaveCount(0);
  90  |     },
  91  |   );
  92  | 
  93  |   test(
  94  |     'minutes per day rebuild the days and survive a reload',
  95  |     { tag: ['@REQ-PLAN-04'] },
  96  |     async ({ authedPage, user, api, catalog, plan }) => {
  97  |       // 1. Arrange 60 minutes, open /plan and pick 15
  98  |       await arrange(api, user.token, catalog, 60);
  99  |       await plan.goto();
  100 |       await expect(plan.day(localDate(0))).toHaveAttribute('data-value', '60');
  101 |       await plan.minutesOption(15).click();
  102 |       await expect(plan.minutes).toHaveAttribute('data-value', '15');
  103 |       await expect(plan.minutesOption(15)).toHaveAttribute('data-state', 'on');
  104 |       await expect(plan.day(localDate(0))).toHaveAttribute('data-value', '15');
  105 |       await expect(plan.day(localDate(1))).toHaveAttribute('data-value', '15');
  106 | 
  107 |       // 2. Reload and read the plan through the API
  108 |       await authedPage.reload();
  109 |       await expect(plan.minutes).toHaveAttribute('data-value', '15');
  110 |       await expect(plan.day(localDate(0))).toHaveAttribute('data-value', '15');
  111 |       expect((await api.plan(user.token)).perDay).toBe(15);
  112 |       expect((await api.interviews(user.token)).active?.minutesPerDay).toBe(15);
  113 |     },
  114 |   );
  115 | 
  116 |   test(
  117 |     'tasks per day persist across a reload',
  118 |     { tag: ['@REQ-PLAN-04'] },
  119 |     async ({ authedPage, user, api, catalog, plan }) => {
  120 |       // 1. Arrange, open /plan and pick 5 tasks
  121 |       await arrange(api, user.token, catalog);
  122 |       await plan.goto();
> 123 |       await expect(plan.tasks).toHaveAttribute('data-value', '3');
      |                                ^ Error: expect(locator).toHaveAttribute(expected) failed
  124 |       await plan.tasksOption(5).click();
  125 |       await expect(plan.tasks).toHaveAttribute('data-value', '5');
  126 |       await expect(plan.tasksOption(5)).toHaveAttribute('data-state', 'on');
  127 |       await expect(plan.bonus).toBeVisible();
  128 | 
  129 |       // 2. Reload
  130 |       await authedPage.reload();
  131 |       await expect(plan.tasks).toHaveAttribute('data-value', '5');
  132 |     },
  133 |   );
  134 | 
  135 |   test(
  136 |     'a day opens its round in the quiz frame, the result closes it and Again runs again',
  137 |     { tag: ['@REQ-PLAN-04'] },
  138 |     async ({ authedPage, user, api, catalog, plan, quiz }) => {
  139 |       const today = localDate(0);
  140 | 
  141 |       // 1. Arrange 15 minutes, open /plan and click today's «Тест» row
  142 |       await arrange(api, user.token, catalog, 15);
  143 |       await plan.goto();
  144 |       await plan.step('test').click();
  145 |       await expect(authedPage).toHaveURL(new RegExp(`/plan/day\\?d=${today}$`));
  146 |       await expect(plan.run).toHaveAttribute('data-key', today);
  147 |       await expect(quiz.progress).toHaveAttribute('data-value', '1');
  148 |       await expect(quiz.progress).toHaveAttribute('data-total', '15');
  149 | 
  150 |       // 2. Answer all 15 questions correctly
  151 |       for (let i = 0; i < 14; i++) {
  152 |         await quiz.answerCorrectly(api);
  153 |         await quiz.goNext();
  154 |       }
  155 |       // the last «next» leads to the plan result, not to the quiz results that goNext waits for
  156 |       await quiz.answerCorrectly(api);
  157 |       await quiz.next.click();
  158 |       await expect(plan.result).toBeAttached();
  159 |       await expect(plan.resultPercent).toHaveAttribute('data-value', '100');
  160 |       await expect(plan.resultSummary).toHaveAttribute('data-value', '15');
  161 |       await expect(plan.resultDay).toHaveAttribute('data-state', 'done');
  162 | 
  163 |       // 3. Again
  164 |       await plan.again.click();
  165 |       await expect(authedPage).toHaveURL(new RegExp(`/plan/day\\?d=${today}&run=1$`));
  166 |       await expect(plan.run).toHaveAttribute('data-key', today);
  167 |       await expect(quiz.progress).toHaveAttribute('data-value', '1');
  168 |       await expect(quiz.progress).toHaveAttribute('data-total', '15');
  169 | 
  170 |       // 4. Leave the second run unfinished: the day stays done
  171 |       await plan.goto();
  172 |       await expect(plan.day(today)).toHaveAttribute('data-state', 'done');
  173 |       await expect(plan.step('test')).toHaveAttribute('data-state', 'done');
  174 |     },
  175 |   );
  176 | 
  177 |   test(
  178 |     'a guest on /plan or /plan/day goes to the login',
  179 |     { tag: ['@REQ-PLAN-04'] },
  180 |     async ({ page, plan }) => {
  181 |       // 1. Open /plan, then /plan/day as a guest. Observed: both end at next=%2Fplan
  182 |       // (the day is not kept in next; test-ids.md names only /login?next=%2Fplan)
  183 |       await page.goto('plan');
  184 |       await expect(page).toHaveURL(/\/login\?next=%2Fplan$/);
  185 |       await expect(plan.root).toHaveCount(0);
  186 | 
  187 |       await page.goto(`plan/day?d=${localDate(0)}`);
  188 |       await expect(page).toHaveURL(/\/login\?next=%2Fplan$/);
  189 |       await expect(plan.root).toHaveCount(0);
  190 |       await expect(plan.run).toHaveCount(0);
  191 |     },
  192 |   );
  193 | });
  194 | 
```