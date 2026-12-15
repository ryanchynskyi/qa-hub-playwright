# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/daily.spec.ts >> Daily tasks (UI) >> Task goes pending → running → done, reward added once
- Location: tests/e2e/daily.spec.ts:223:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: locator('[data-testid="task"][data-key="2026-12-16:1"]')
Expected: "pending"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" locator('[data-testid="task"][data-key="2026-12-16:1"]') with timeout 5000ms
  - waiting for locator('[data-testid="task"][data-key="2026-12-16:1"]')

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
    - text: PW Tester pw-2e659fa7@example.test
  - button "Вийти"
- banner:
  - 'button "Вигляд: тема й доступність"'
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
  192 |       await expect(dashboard.tasks).toHaveCount(3);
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
> 233 |       await expect(row).toHaveAttribute('data-state', 'pending');
      |                         ^ Error: expect(locator).toHaveAttribute(expected) failed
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