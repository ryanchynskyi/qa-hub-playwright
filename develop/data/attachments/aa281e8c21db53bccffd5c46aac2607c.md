# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/daily.spec.ts >> Daily tasks (UI) >> New guest gets 3 pending tasks
- Location: tests/e2e/daily.spec.ts:55:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('today')
Expected: "0"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByTestId('today') with timeout 5000ms
  - waiting for getByTestId('today')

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
    - /url: /login?next=%2Fdash
- banner:
  - 'button "Вигляд: тема й доступність"'
  - link "Увійти":
    - /url: /login?next=%2Fdash
  - paragraph:
    - text: Гостьовий режим · прогрес лише в цьому браузері
    - link "Увійти":
      - /url: /login?next=%2Fdash
    - text: ·
    - link "Створити акаунт":
      - /url: /register?next=%2Fdash
- main:
  - heading "Почнімо" [level=1]
  - text: Зроблено 0 з 3
  - region "Три кроки до плану підготовки":
    - paragraph: Три кроки до плану підготовки
    - list:
      - listitem:
        - link "Пройди перший тест ~5 хв · покаже слабкі теми":
          - /url: /quiz?pick=1
      - listitem:
        - 'link "Обери теми співбесіди 3–5 тем: SQL, API, Playwright…"':
          - /url: /dash?focus=edit
      - listitem:
        - link "Додай дату співбесіди Складемо план по днях":
          - /url: /profile/interview
  - region "Перший тест":
    - paragraph: Наступний крок ~5 хв
    - paragraph: Перший тест
    - paragraph: Обери тему і відповідай
    - link "ПОЧАТИ":
      - /url: /quiz?pick=1
  - paragraph: ТВІЙ ТИЖДЕНЬ
  - paragraph: Готовність, точність і слабкі теми з’являться тут після першого тесту.
  - paragraph:
    - text: Показуємо всі теми.
    - button "Налаштувати фокус"
  - paragraph:
    - text: Прогрес лише в цьому браузері ·
    - link "Створити акаунт":
      - /url: /register?next=%2Fdash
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
  1   | // spec: specs/phase2-daily.md
  2   | // seed: tests/seed.spec.ts
  3   | import { expect, test } from '../../src/fixtures';
  4   | import type { ApiClient } from '../../src/api/client';
  5   | import type { Catalog, DailyTask } from '../../src/api/schemas';
  6   | 
  7   | const TASK_TYPES: DailyTask['type'][] = [
  8   |   'ANSWER_N',
  9   |   'ACCURACY',
  10  |   'REVIEW_DUE',
  11  |   'READ_ARTICLE',
  12  |   'CODE_REVIEW',
  13  |   'WEAK_SPOT',
  14  | ];
  15  | const TZ = 'Europe/Kyiv';
  16  | 
  17  | function localDate(at: Date): string {
  18  |   return at.toLocaleDateString('en-CA', { timeZone: TZ });
  19  | }
  20  | 
  21  | /** First task the API can advance with answers (ANSWER_N / CODE_REVIEW); a fresh set always has one. */
  22  | function answerableTask(tasks: DailyTask[]): DailyTask {
  23  |   const task = tasks.find((t) => t.type === 'ANSWER_N' || t.type === 'CODE_REVIEW');
  24  |   if (!task) throw new Error(`No ANSWER_N/CODE_REVIEW task in ${tasks.map((t) => t.type).join()}`);
  25  |   return task;
  26  | }
  27  | 
  28  | /** `times` correct answers to questions not in `skip`, matching the task's sections or topic (no topic: any). */
  29  | async function answerFor(
  30  |   api: ApiClient,
  31  |   catalog: Catalog,
  32  |   token: string,
  33  |   task: DailyTask,
  34  |   times: number,
  35  |   skip: string[] = [],
  36  | ): Promise<void> {
  37  |   const sectionIds =
  38  |     task.params.sectionIds ??
  39  |     catalog.sections
  40  |       .filter((s) => !task.params.topicId || s.topicId === task.params.topicId)
  41  |       .map((s) => s.id);
  42  |   let done = 0;
  43  |   for (const sectionId of sectionIds) {
  44  |     for (const question of await api.questions(sectionId)) {
  45  |       if (done === times) return;
  46  |       if (skip.includes(question.id)) continue;
  47  |       await api.checkAnswer(question.id, await api.correctIndex(question.id), token);
  48  |       done++;
  49  |     }
  50  |   }
  51  |   expect(done, `questions available for ${task.type} ${task.id}`).toBe(times);
  52  | }
  53  | 
  54  | test.describe('Daily tasks (UI)', () => {
  55  |   test('New guest gets 3 pending tasks', { tag: ['@REQ-PROG-02'] }, async ({ dashboard }) => {
  56  |     // 1. Open /dash as a fresh guest
  57  |     await dashboard.goto();
> 58  |     await expect(dashboard.today).toHaveAttribute('data-value', '0');
      |                                   ^ Error: expect(locator).toHaveAttribute(expected) failed
  59  |     await expect(dashboard.today).toHaveAttribute('data-total', '3');
  60  |     await expect(dashboard.todayState).toHaveAttribute('data-state', 'run');
  61  | 
  62  |     // 2. Count the task elements
  63  |     await expect(dashboard.tasks).toHaveCount(3);
  64  |     for (const task of await dashboard.tasks.all()) {
  65  |       await expect(task).toHaveAttribute('data-state', 'pending');
  66  |     }
  67  | 
  68  |     // 3. Read key and data-type of each
  69  |     const date = localDate(new Date());
  70  |     const keys = await dashboard.taskKeys();
  71  |     const slots = keys.map((key) => {
  72  |       expect(key).toMatch(new RegExp(`^${date}:\\d+$`));
  73  |       return key.split(':')[1];
  74  |     });
  75  |     expect(new Set(slots).size, 'three different slots').toBe(3);
  76  |     for (const task of await dashboard.tasks.all()) {
  77  |       const type = await task.getAttribute('data-type');
  78  |       expect(TASK_TYPES).toContain(type);
  79  |     }
  80  | 
  81  |     // 4. Inspect task-start: only the first task is primary
  82  |     const starts = dashboard.taskStart(dashboard.tasks);
  83  |     await expect(starts).toHaveCount(3);
  84  |     await expect(starts.first()).toHaveAttribute('data-state', 'primary');
  85  |     await expect(starts.nth(1)).not.toHaveAttribute('data-state', 'primary');
  86  |     await expect(starts.nth(2)).not.toHaveAttribute('data-state', 'primary');
  87  |     await expect(dashboard.todayContinue).toBeVisible();
  88  |   });
  89  | 
  90  |   test(
  91  |     'Count chosen on an untouched guest set applies at once',
  92  |     { tag: ['@REQ-PROG-02'] },
  93  |     async ({ dashboard, profile }) => {
  94  |       // 1. Remember the 3 task keys, then open /profile
  95  |       await dashboard.goto();
  96  |       await expect(dashboard.tasks).toHaveCount(3);
  97  |       const original = await dashboard.taskKeys();
  98  |       await profile.goto();
  99  | 
  100 |       // 2. Click option 5
  101 |       await profile.setDailyCount(5);
  102 |       await expect(profile.dailyOption(5)).toHaveAttribute('aria-pressed', 'true');
  103 |       await expect(profile.dailyPending).toHaveCount(0);
  104 | 
  105 |       // 3. Open /dash
  106 |       await dashboard.goto();
  107 |       await expect(dashboard.today).toHaveAttribute('data-total', '5');
  108 |       await expect(dashboard.tasks).toHaveCount(5);
  109 |       for (const task of await dashboard.tasks.all()) {
  110 |         await expect(task).toHaveAttribute('data-state', 'pending');
  111 |       }
  112 |       expect((await dashboard.taskKeys()).slice(0, 3)).toEqual(original);
  113 | 
  114 |       // 4. Return to /profile, choose 3, open /dash
  115 |       await profile.goto();
  116 |       await profile.setDailyCount(3);
  117 |       await dashboard.goto();
  118 |       await expect(dashboard.today).toHaveAttribute('data-total', '3');
  119 |       await expect(dashboard.tasks).toHaveCount(3);
  120 |       expect(await dashboard.taskKeys()).toEqual(original);
  121 |     },
  122 |   );
  123 | 
  124 |   test(
  125 |     'Account: the choice is saved on the server and survives reload',
  126 |     { tag: ['@REQ-PROG-02'] },
  127 |     async ({ authedPage, profile, dashboard, user, api }) => {
  128 |       // 1. Open /profile, click option 4
  129 |       await profile.goto();
  130 |       await profile.setDailyCount(4);
  131 |       await expect(profile.dailyError).toHaveCount(0);
  132 | 
  133 |       // 2. Reload /profile
  134 |       await authedPage.reload();
  135 |       await expect(profile.dailyOption(4)).toHaveAttribute('aria-pressed', 'true');
  136 | 
  137 |       // 3. Open /dash
  138 |       await dashboard.goto();
  139 |       await expect(dashboard.today).toHaveAttribute('data-total', '4');
  140 |       await expect(dashboard.tasks).toHaveCount(4);
  141 | 
  142 |       // 4. The server agrees
  143 |       const progress = await api.progress(user.token);
  144 |       expect(progress.dailyTaskCount).toBe(4);
  145 |       expect(progress.daily?.tasks).toHaveLength(4);
  146 |     },
  147 |   );
  148 | 
  149 |   test(
  150 |     'Account: a started set keeps its size, the hint shows',
  151 |     { tag: ['@REQ-PROG-02'] },
  152 |     async ({ authedPage: _signedIn, profile, dashboard, user, api, catalog }) => {
  153 |       // 1. Start the set through the API
  154 |       const before = (await api.progress(user.token)).daily;
  155 |       expect(before?.tasks, 'a set of 3 tasks').toHaveLength(3);
  156 |       const task = answerableTask(before!.tasks);
  157 |       await answerFor(api, catalog, user.token, task, 1);
  158 |       const started = (await api.progress(user.token)).daily!.tasks.find((t) => t.id === task.id)!;
```