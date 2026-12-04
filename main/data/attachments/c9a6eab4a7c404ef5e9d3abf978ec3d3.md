# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/daily.spec.ts >> Daily tasks (UI) >> Guest: a deferred count applies on the next local day
- Location: tests/e2e/daily.spec.ts:180:3

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('task')
Expected: 3
Received: 0
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByTestId('task') with timeout 5000ms
  - waiting for getByTestId('task')
    14 × locator resolved to 0 elements
       - unexpected value "0"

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
            - /url: /login?next=%2Fdash
    - generic [ref=e47]:
      - banner [ref=e49]:
        - generic [ref=e51]:
          - 'button "Вигляд: тема й доступність" [ref=e52] [cursor=pointer]'
          - link "Увійти" [ref=e56] [cursor=pointer]:
            - /url: /login?next=%2Fdash
        - paragraph [ref=e57]:
          - generic [ref=e58]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e59]:
            - link "Увійти" [ref=e60] [cursor=pointer]:
              - /url: /login?next=%2Fdash
            - text: ·
            - link "Створити акаунт" [ref=e61] [cursor=pointer]:
              - /url: /register?next=%2Fdash
      - main [ref=e63]:
        - generic [ref=e64]:
          - generic [ref=e65]:
            - heading "Почнімо" [level=1] [ref=e66]
            - generic [ref=e67]: Зроблено 0 з 3
          - generic [ref=e68]:
            - region [ref=e69]:
              - paragraph [ref=e70]: Три кроки до плану підготовки
              - list [ref=e71]:
                - listitem [ref=e72]:
                  - link "Пройди перший тест ~5 хв · покаже слабкі теми" [ref=e73] [cursor=pointer]:
                    - /url: /quiz?pick=1
                    - generic [aria-hidden] [ref=e74]: "1"
                    - generic [ref=e75]:
                      - generic [ref=e76]: Пройди перший тест
                      - generic [ref=e77]: ~5 хв · покаже слабкі теми
                    - generic [aria-hidden] [ref=e78]: ›
                - listitem [ref=e79]:
                  - 'link "Обери теми співбесіди 3–5 тем: SQL, API, Playwright…" [ref=e80] [cursor=pointer]':
                    - /url: /dash?focus=edit
                    - generic [aria-hidden] [ref=e81]: "2"
                    - generic [ref=e82]:
                      - generic [ref=e83]: Обери теми співбесіди
                      - generic [ref=e84]: "3–5 тем: SQL, API, Playwright…"
                    - generic [aria-hidden] [ref=e85]: ›
                - listitem [ref=e86]:
                  - link "Додай дату співбесіди Складемо план по днях" [ref=e87] [cursor=pointer]:
                    - /url: /profile/interview
                    - generic [aria-hidden] [ref=e88]: "3"
                    - generic [ref=e89]:
                      - generic [ref=e90]: Додай дату співбесіди
                      - generic [ref=e91]: Складемо план по днях
                    - generic [aria-hidden] [ref=e92]: ›
            - region [ref=e93]:
              - paragraph [ref=e94]:
                - generic [ref=e95]: Наступний крок
                - generic [ref=e96]: ~5 хв
              - paragraph [ref=e97]: Перший тест
              - paragraph [ref=e98]: Обери тему і відповідай
              - link "ПОЧАТИ" [ref=e99] [cursor=pointer]:
                - /url: /quiz?pick=1
                - text: ПОЧАТИ
                - generic [aria-hidden] [ref=e100]: →
            - generic [ref=e101]:
              - paragraph [ref=e102]: ТВІЙ ТИЖДЕНЬ
              - paragraph [ref=e111]: Готовність, точність і слабкі теми з’являться тут після першого тесту.
          - paragraph [ref=e112]:
            - text: Показуємо всі теми.
            - button "Налаштувати фокус" [ref=e113] [cursor=pointer]
          - paragraph [ref=e114]:
            - generic [ref=e115]: Прогрес лише в цьому браузері ·
            - link "Створити акаунт" [ref=e116] [cursor=pointer]:
              - /url: /register?next=%2Fdash
      - contentinfo [ref=e117]:
        - generic [ref=e118]:
          - generic [ref=e119]:
            - link "qa-hub" [ref=e120] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e123]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e124]:
              - link "Telegram-канал" [ref=e125] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e128] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e129]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e130]:
                - button "UA" [pressed] [ref=e131] [cursor=pointer]
                - button "EN" [ref=e132] [cursor=pointer]
          - navigation "Акаунт" [ref=e133]:
            - paragraph [ref=e134]: Акаунт
            - link "Профіль" [ref=e135] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e136] [cursor=pointer]:
              - /url: /privacy.html
  - status
```

# Test source

```ts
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
  159 |       expect(started.progress > 0 || started.completedAt !== null).toBe(true);
  160 |       const keys = before!.tasks.map((t) => t.id);
  161 | 
  162 |       // 2. Open /profile, click option 5
  163 |       await profile.goto();
  164 |       await profile.setDailyCount(5);
  165 |       await expect(profile.dailyPending).toBeVisible();
  166 | 
  167 |       // 3. Open /dash: the old size is kept
  168 |       await dashboard.goto();
  169 |       await expect(dashboard.today).toHaveAttribute('data-total', '3');
  170 |       await expect(dashboard.tasks).toHaveCount(3);
  171 |       expect((await dashboard.taskKeys()).sort()).toEqual([...keys].sort());
  172 | 
  173 |       // 4. Back on /profile click option 3
  174 |       await profile.goto();
  175 |       await profile.setDailyCount(3);
  176 |       await expect(profile.dailyPending).toHaveCount(0);
  177 |     },
  178 |   );
  179 | 
  180 |   test(
  181 |     'Guest: a deferred count applies on the next local day',
  182 |     { tag: ['@REQ-PROG-02'] },
  183 |     async ({ page, dashboard, profile, quiz, api, catalog }) => {
  184 |       const start = new Date('2026-11-02T10:00:00+02:00');
  185 |       const today = localDate(start);
  186 |       const tomorrow = localDate(new Date(start.getTime() + 24 * 3600 * 1000));
  187 |       // The clock goes in before the first load, so the app never sees the real date.
  188 |       await page.clock.install({ time: start });
  189 | 
  190 |       // 1. As a guest, start the set (one correct answer in the task's section), open /profile
  191 |       await dashboard.goto();
> 192 |       await expect(dashboard.tasks).toHaveCount(3);
      |                                     ^ Error: expect(locator).toHaveCount(expected) failed
  193 |       const task = dashboard.taskOfType('ANSWER_N').or(dashboard.taskOfType('CODE_REVIEW')).first();
  194 |       const href = await dashboard.taskStart(task).getAttribute('href');
  195 |       // ANSWER_N without a topic links to /quiz?pick=1: any section advances it.
  196 |       const sectionId = /\/quiz\/([^/?#]+)/.exec(href ?? '')?.[1] ?? catalog.sections[0]!.id;
  197 |       const taskKey = await task.getAttribute('data-key');
  198 |       await quiz.goto(sectionId);
  199 |       await quiz.startRun();
  200 |       await quiz.answerCorrectly(api);
  201 |       await dashboard.goto();
  202 |       await expect(dashboard.task(taskKey ?? '')).not.toHaveAttribute('data-state', 'pending');
  203 |       await profile.goto();
  204 | 
  205 |       // 2. Click option 5
  206 |       await profile.setDailyCount(5);
  207 |       await expect(profile.dailyPending).toBeVisible();
  208 |       await dashboard.goto();
  209 |       await expect(dashboard.today).toHaveAttribute('data-total', '3');
  210 |       expect(taskKey).toMatch(new RegExp(`^${today}:`));
  211 | 
  212 |       // 3. Advance the clock past local midnight and reload /dash
  213 |       await page.clock.fastForward('15:00:00');
  214 |       await page.reload();
  215 |       await expect(dashboard.today).toHaveAttribute('data-total', '5');
  216 |       await expect(dashboard.tasks).toHaveCount(5);
  217 |       for (const key of await dashboard.taskKeys()) {
  218 |         expect(key).toMatch(new RegExp(`^${tomorrow}:\\d+$`));
  219 |       }
  220 |     },
  221 |   );
  222 | 
  223 |   test(
  224 |     'Task goes pending → running → done, reward added once',
  225 |     { tag: ['@REQ-PROG-03'] },
  226 |     async ({ authedPage, dashboard, user, api, catalog }) => {
  227 |       // 1. CODE_REVIEW (target 3): 5 tasks of a fresh account always hold one
  228 |       const { daily } = await api.setDailyCount(user.token, 5);
  229 |       const task = daily!.tasks.find((t) => t.type === 'CODE_REVIEW')!;
  230 |       await authedPage.reload();
  231 |       const row = dashboard.task(task.id);
  232 |       const progress = dashboard.taskProgress(row);
  233 |       await expect(row).toHaveAttribute('data-state', 'pending');
  234 |       await expect(progress).toHaveAttribute('data-value', '0');
  235 |       await expect(progress).toHaveAttribute('data-total', String(task.target));
  236 |       await expect(progress).toHaveAttribute('data-reward', String(task.rewardXp));
  237 | 
  238 |       // 2. target-1 correct answers, reload
  239 |       await answerFor(api, catalog, user.token, task, task.target - 1);
  240 |       await authedPage.reload();
  241 |       await expect(row).toHaveAttribute('data-state', 'running');
  242 |       await expect(progress).toHaveAttribute('data-value', String(task.target - 1));
  243 |       await expect(dashboard.today).toHaveAttribute('data-value', '0');
  244 |       const midLog = (await api.progress(user.token)).xpLog;
  245 |       expect(midLog.filter((e) => e.reason === 'daily_task')).toHaveLength(0);
  246 | 
  247 |       // 3. The last answer, reload
  248 |       const answered = Object.keys((await api.progress(user.token)).questions);
  249 |       await answerFor(api, catalog, user.token, task, 1, answered);
  250 |       await authedPage.reload();
  251 |       await expect(row).toHaveAttribute('data-state', 'done');
  252 |       await expect(progress).toHaveAttribute('data-value', String(task.target));
  253 |       await expect(dashboard.taskStart(row)).toHaveCount(0);
  254 |       await expect(dashboard.today).toHaveAttribute('data-value', '1');
  255 | 
  256 |       // 4. Exactly one daily_task reward
  257 |       const rewards = (await api.progress(user.token)).xpLog.filter(
  258 |         (e) => e.reason === 'daily_task',
  259 |       );
  260 |       expect(rewards).toHaveLength(1);
  261 |       expect(rewards[0]!.refId).toBe(task.id);
  262 |       expect(rewards[0]!.amount).toBe(Number(await progress.getAttribute('data-reward')));
  263 |     },
  264 |   );
  265 | });
  266 | 
```