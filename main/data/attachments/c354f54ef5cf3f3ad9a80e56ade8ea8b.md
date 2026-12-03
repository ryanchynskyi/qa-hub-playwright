# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/onboarding.spec.ts >> short dashboard and tour >> the tour runs through its steps to Готово
- Location: tests/e2e/onboarding.spec.ts:234:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('tour')
Expected: "today"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByTestId('tour') with timeout 5000ms
  - waiting for getByTestId('tour')

```

```yaml
- link "Перейти до вмісту":
  - /url: "#main-content"
- complementary "Бічна панель":
  - 'link "QA Interview Hub: дашборд"':
    - /url: /dash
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
    - link "Лідери":
      - /url: /leaderboard
    - link "Ігри":
      - /url: /games
  - button "Підтримати автора"
  - button "Допомога й відгук"
  - 'link "Гість: Профіль"':
    - /url: /profile
    - text: Г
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
  - heading "Привіт." [level=1]
  - paragraph: Щодня беремо найслабші теми.
  - paragraph:
    - text: Показуємо всі теми.
    - button "Налаштувати фокус"
  - heading "Сьогодні · 0 з 3" [level=2]
  - text: +50 XP за всі
  - link "Скільки завдань на день":
    - /url: /profile
  - list:
    - listitem:
      - link "Тест на 80%+ 10+ питань · ~5 хв":
        - /url: /quiz?pick=1
      - link "Почати →":
        - /url: /quiz?pick=1
      - text: 0/1 · +40 XP TODO
    - listitem:
      - 'link "Код: знайди помилку · 3"':
        - /url: /quiz/pwfix
      - text: 0/3 · +35 XP TODO
    - listitem:
      - link "10 відповідей у тестах":
        - /url: /quiz?pick=1
      - text: 0/10 · +30 XP TODO
  - text: RUN reset через 19 год 16 хв
  - region "Готовність":
    - heading "Готовність" [level=2]
    - img "Готовність 0 зі 100"
    - text: / 100 · мета 70
    - button "чому 0? ›"
    - img "0 зі 100, мета 70"
    - region "Найслабші теми":
      - heading "Найслабші теми" [level=2]
      - link "Playwright —":
        - /url: /quiz/playwright
      - link "Cypress —":
        - /url: /quiz/cypress
      - link "TypeScript —":
        - /url: /quiz/typescript
  - region "Питання дня":
    - heading "Питання дня" [level=2]
    - text: "03.12"
    - paragraph: Чим відрізняються 502 Bad Gateway і 504 Gateway Timeout?
    - group "Варіанти відповіді":
      - button "1 502 означає синтаксичну помилку в запиті клієнта, а 504 — прострочений токен у його авторизації"
      - 'button "2 Це синоніми: їх повертають різні версії nginx для одного й того самого збою з’єднання з upstream"'
      - 'button "3 502: проксі отримав некоректну відповідь або не зміг з’єднатися з upstream; 504: upstream не відповів у межах таймауту"'
      - button "4 502 повертає лише CDN, а 504 — лише сам застосунок після внутрішнього таймауту"
    - status
  - link "Ігри · Знайди баг · Рев'ю PR":
    - /url: /games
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
  143 |       // 2. Click focus-skip
  144 |       await focus.skip.click();
  145 |       await expect(focus.gate).toBeHidden();
  146 |       await expect(shell.sidebar).toBeVisible();
  147 |       await expect(dashboard.root).toBeVisible();
  148 |       await expect(focus.skipped).toContainText('Показуємо всі теми.');
  149 |       await expect(tour.overlay).toHaveAttribute('data-key', 'today');
  150 |       await expect(focus.setupOpen).toBeVisible();
  151 |       await expect(focus.summary).toHaveCount(0);
  152 | 
  153 |       // 3. Read localStorage qa-hub-focus: the ticked topic is not saved
  154 |       await expect.poll(() => readStorage(page, 'qa-hub-focus')).toBe('skipped');
  155 |     },
  156 |   );
  157 | 
  158 |   test(
  159 |     'the skip survives a reload and /',
  160 |     { tag: ['@REQ-GEN-12'] },
  161 |     async ({ page, shell, focus }) => {
  162 |       // 1. Click focus-skip, reload /dash
  163 |       await focus.skip.click();
  164 |       await expect(focus.gate).toBeHidden();
  165 |       await page.reload();
  166 |       await expect(shell.sidebar).toBeVisible();
  167 |       await expect(focus.skipped).toBeVisible();
  168 |       await expect(focus.gate).toBeHidden();
  169 | 
  170 |       // 2. Open the root page '/'
  171 |       await page.goto('');
  172 |       await expect(shell.sidebar).toBeVisible();
  173 |       await expect(focus.skipped).toBeVisible();
  174 |       await expect(focus.gate).toBeHidden();
  175 |     },
  176 |   );
  177 | });
  178 | 
  179 | test.describe('short dashboard and tour', () => {
  180 |   // DASH-030: a visitor who skipped the wizard and has no activity yet. The first visit now opens
  181 |   // the guest home, and the wizard only follows a first run, which is activity itself.
  182 |   test.use({ visitor: 'skipped' });
  183 | 
  184 |   test(
  185 |     "a new visitor's short dashboard hides the full blocks until first activity",
  186 |     { tag: ['@REQ-GEN-14'] },
  187 |     async ({ page, dashboard, shell, tour }) => {
  188 |       // 1. Open /dash with the focus skipped
  189 |       await dashboard.goto();
  190 |       await expect(shell.sidebar).toBeVisible();
  191 | 
  192 |       // 2. Check the kept blocks first: only the short dashboard has a locked topic list
  193 |       await expect(dashboard.title).toBeVisible();
  194 |       await expect(dashboard.quickstart).toBeVisible();
  195 |       // A skipped focus keeps the track switch, set to all tracks.
  196 |       await expect(dashboard.quickstartTrack('all')).toHaveAttribute('aria-pressed', 'true');
  197 |       await expect(dashboard.topics).toHaveAttribute('data-state', 'locked');
  198 |       await expect(dashboard.topicsLock).toBeVisible();
  199 | 
  200 |       // 3. Check the hidden blocks
  201 |       for (const block of dashboard.fullOnly) await expect(block).toHaveCount(0);
  202 | 
  203 |       // 4. Another /dash with no quiz, Recall or KB page in between does not arm the tour
  204 |       await page.reload();
  205 |       await expect(dashboard.topics).toHaveAttribute('data-state', 'locked');
  206 |       await expect(tour.pop).toHaveCount(0);
  207 |     },
  208 |   );
  209 | 
  210 |   for (const target of ['quiz', 'recall', 'kb'] as const) {
  211 |     test(
  212 |       `opening ${target} arms the tour on the next dashboard`,
  213 |       { tag: ['@REQ-GEN-14'] },
  214 |       async ({ dashboard, shell, tour }) => {
  215 |         // 1. Open /dash with the focus skipped, then open the page
  216 |         await dashboard.goto();
  217 |         await shell.open(target);
  218 |         await shell.expectActive(target);
  219 | 
  220 |         // 2. Open the dashboard
  221 |         await shell.open('dash');
  222 |         await expect(tour.pop).toBeVisible();
  223 |         await expect(tour.overlay).toHaveAttribute('data-key', 'today');
  224 |         await expect(tour.pop).toHaveAttribute('role', 'dialog');
  225 | 
  226 |         // 3. Check the blocks the tour unhides
  227 |         await expect(dashboard.today).toHaveCount(1);
  228 |         await expect(dashboard.ready).toHaveCount(1);
  229 |         await expect(dashboard.topicsLock).toHaveCount(0);
  230 |       },
  231 |     );
  232 |   }
  233 | 
  234 |   test(
  235 |     'the tour runs through its steps to Готово',
  236 |     { tag: ['@REQ-GEN-14', '@responsive'] },
  237 |     async ({ dashboard, shell, tour }) => {
  238 |       // 1. Open /dash with the focus skipped, open /quiz, open the dashboard
  239 |       await dashboard.goto();
  240 |       await shell.open('quiz');
  241 |       await shell.expectActive('quiz');
  242 |       await shell.open('dash');
> 243 |       await expect(tour.overlay).toHaveAttribute('data-key', 'today');
      |                                  ^ Error: expect(locator).toHaveAttribute(expected) failed
  244 |       await expect(tour.counter).toHaveAttribute('data-value', '1');
  245 |       await expect(tour.counter).toHaveAttribute('data-total', /^\d+$/);
  246 |       const total = await numberValue(tour.counter, 'data-total');
  247 |       await expect(tour.next).toHaveText('Далі');
  248 |       await expect(tour.skip).toBeVisible();
  249 | 
  250 |       // 2. Click tour-next once
  251 |       await tour.ready();
  252 |       await tour.next.click();
  253 |       await expect(tour.overlay).toHaveAttribute('data-key', 'dash-ready');
  254 |       await expect(tour.counter).toHaveAttribute('data-value', '2');
  255 | 
  256 |       // 3. Walk to the last step
  257 |       await tour.walkToEnd();
  258 |       await expect(tour.overlay).toHaveAttribute('data-key', 'why-open');
  259 |       await expect(tour.counter).toHaveAttribute('data-value', String(total));
  260 | 
  261 |       // 4. Click Готово
  262 |       await tour.next.click();
  263 |       await expect(tour.overlay).toHaveCount(0);
  264 |       await expect(dashboard.today).toBeVisible();
  265 |       await expect(dashboard.ready).toBeVisible();
  266 |     },
  267 |   );
  268 | 
  269 |   test(
  270 |     'tour-skip ends the tour and a reload does not start it again',
  271 |     { tag: ['@REQ-GEN-14'] },
  272 |     async ({ page, dashboard, shell, tour }) => {
  273 |       // 1. Open /dash with the focus skipped, open /kb, open the dashboard, click tour-skip
  274 |       await dashboard.goto();
  275 |       await shell.open('kb');
  276 |       await shell.expectActive('kb');
  277 |       await shell.open('dash');
  278 |       await tour.ready();
  279 |       await tour.skip.click();
  280 |       await expect(tour.overlay).toHaveCount(0);
  281 |       await expect(dashboard.today).toBeVisible();
  282 |       await expect(dashboard.ready).toBeVisible();
  283 | 
  284 |       // 2. Read qa-hub-tour-v1
  285 |       await expect.poll(() => readStorage(page, 'qa-hub-tour-v1')).toContain('"stage":"done"');
  286 | 
  287 |       // 3. Reload /dash
  288 |       await page.reload();
  289 |       await expect(dashboard.today).toBeVisible();
  290 |       await expect(tour.overlay).toHaveCount(0);
  291 |     },
  292 |   );
  293 | 
  294 |   test(
  295 |     'Escape ends the tour and a reload does not start it again',
  296 |     { tag: ['@REQ-GEN-14'] },
  297 |     async ({ page, dashboard, shell, tour }) => {
  298 |       // 1. Open /dash with the focus skipped, open /quiz, open the dashboard, tour-next once, press Escape
  299 |       await dashboard.goto();
  300 |       await shell.open('quiz');
  301 |       await shell.expectActive('quiz');
  302 |       await shell.open('dash');
  303 |       await tour.ready();
  304 |       await tour.next.click();
  305 |       await expect(tour.counter).toHaveAttribute('data-value', '2');
  306 |       await page.keyboard.press('Escape');
  307 |       await expect(tour.overlay).toHaveCount(0);
  308 |       await expect(dashboard.today).toBeVisible();
  309 |       await expect(dashboard.ready).toBeVisible();
  310 |       await expect.poll(() => readStorage(page, 'qa-hub-tour-v1')).toContain('"stage":"done"');
  311 | 
  312 |       // 2. Reload /dash
  313 |       await page.reload();
  314 |       await expect(dashboard.today).toBeVisible();
  315 |       await expect(tour.overlay).toHaveCount(0);
  316 |     },
  317 |   );
  318 | });
  319 | 
```