# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/onboarding.spec.ts >> focus wizard >> topics step: next is disabled until a topic is ticked
- Location: tests/e2e/onboarding.spec.ts:34:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('focus-topic').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByTestId('focus-topic').first() with timeout 5000ms
  - waiting for getByTestId('focus-topic').first()

```

```yaml
- main:
  - region "Що вчимо?":
    - 'link "qa-hub: QA Interview Hub, дашборд"':
      - /url: /dash
      - text: qa-hub
    - paragraph: Крок 1 / 2
    - progressbar "Крок 1 / 2"
    - heading "Що вчимо?" [level=1]
    - paragraph: Тести й картки будуть з цих тем. Змінити можна будь-⁠коли.
    - paragraph: Готові набори
    - radiogroup "Готові набори":
      - radio "Manual-база 5 тем · 681 питання"
      - radio "Automation + Playwright 9 тем · 1066 питань"
      - radio "Усе 20 тем · 1799 питань"
    - button "Обрати теми самостійно 20"
    - button "Пропустити"
    - paragraph: Обери хоча б одну тему усього 20 тем
    - button "Далі" [disabled]
- status
```

# Test source

```ts
  1   | import { expect, test } from '../../src/fixtures';
  2   | import { numberValue } from '../../src/helpers/locators';
  3   | import { readStorage } from '../../src/helpers/storage';
  4   | 
  5   | // spec: specs/phase2-onboarding.md
  6   | // seed: tests/seed-new.spec.ts
  7   | 
  8   | test.use({ visitor: 'new' });
  9   | 
  10  | test.describe('first visit', () => {
  11  |   test(
  12  |     'a new visitor gets the guest home instead of the shell',
  13  |     { tag: ['@REQ-GEN-10'] },
  14  |     async ({ dashboard, shell, focus }) => {
  15  |       await dashboard.goto();
  16  |       // The home lives inside the normal shell; only the wizard after the first run replaces it.
  17  |       await expect(focus.home).toBeVisible();
  18  |       await expect(focus.homeStart).toHaveAttribute('href', /\/quiz\/manual\?first=1$/);
  19  |       await expect(focus.gate).toHaveCount(0);
  20  |       await expect(focus.step).toHaveCount(0);
  21  |       await expect(shell.sidebar).toBeVisible();
  22  |       await expect(dashboard.root).toBeHidden();
  23  |     },
  24  |   );
  25  | });
  26  | 
  27  | test.describe('focus wizard', () => {
  28  |   test.beforeEach(async ({ dashboard, quiz, focus }) => {
  29  |     // The wizard opens only from the first-run results (DASH-026).
  30  |     await dashboard.goto();
  31  |     await focus.openAfterFirstRun(quiz);
  32  |   });
  33  | 
  34  |   test(
  35  |     'topics step: next is disabled until a topic is ticked',
  36  |     { tag: ['@REQ-GEN-11'] },
  37  |     async ({ focus }) => {
  38  |       // 1. Step 1: nothing is ticked, next is disabled, skip exists on step 2 only
  39  |       await expect(focus.step).toHaveAttribute('data-value', '1');
> 40  |       await expect(focus.topics.first()).toBeVisible();
      |                                          ^ Error: expect(locator).toBeVisible() failed
  41  |       await expect(focus.ticked).toHaveCount(0);
  42  |       await expect(focus.total).toHaveAttribute('data-value', '0');
  43  |       await expect(focus.next).toBeDisabled();
  44  |       await expect(focus.skip).toHaveCount(0);
  45  | 
  46  |       // 2. Tick one topic, then another
  47  |       await focus.topics.first().click();
  48  |       await expect(focus.ticked).toHaveCount(1);
  49  |       await expect(focus.total).toHaveAttribute('data-value', '1');
  50  |       await expect(focus.next).toBeEnabled();
  51  |       await focus.topics.nth(1).click();
  52  |       await expect(focus.total).toHaveAttribute('data-value', '2');
  53  | 
  54  |       // 3. Untick both: next is disabled again
  55  |       await focus.ticked.first().click();
  56  |       await focus.ticked.first().click();
  57  |       await expect(focus.total).toHaveAttribute('data-value', '0');
  58  |       await expect(focus.next).toBeDisabled();
  59  |     },
  60  |   );
  61  | 
  62  |   test(
  63  |     'level step: middle is preselected and back keeps the ticked topics',
  64  |     { tag: ['@REQ-GEN-11'] },
  65  |     async ({ focus }) => {
  66  |       // 1. Tick sql, next
  67  |       await focus.toLevelStep('sql');
  68  |       await expect(focus.level('middle')).toHaveAttribute('aria-checked', 'true');
  69  |       await expect(focus.save).toBeEnabled();
  70  |       await expect(focus.skip).toBeVisible();
  71  | 
  72  |       // 2. A click on a level only selects it
  73  |       await focus.level('senior').click();
  74  |       await expect(focus.level('senior')).toHaveAttribute('aria-checked', 'true');
  75  |       await expect(focus.step).toHaveAttribute('data-value', '2');
  76  | 
  77  |       // 3. Click focus-back: step 1 with sql still ticked
  78  |       await focus.back.click();
  79  |       await expect(focus.step).toHaveAttribute('data-value', '1');
  80  |       await expect(focus.ticked).toHaveCount(1);
  81  |       await expect(focus.topic('sql')).toHaveAttribute('data-state', 'on');
  82  |       await expect(focus.back).toHaveCount(0);
  83  |     },
  84  |   );
  85  | 
  86  |   test(
  87  |     'saving closes the gate and shows the dashboard with the focus summary',
  88  |     { tag: ['@REQ-GEN-11'] },
  89  |     async ({ page, dashboard, shell, focus, tour }) => {
  90  |       // 1. Tick two topics, next, junior, save
  91  |       const picked = [
  92  |         await focus.topics.first().getAttribute('data-key'),
  93  |         await focus.topics.nth(1).getAttribute('data-key'),
  94  |       ];
  95  |       await focus.topics.first().click();
  96  |       await focus.topics.nth(1).click();
  97  |       await expect(focus.total).toHaveAttribute('data-value', '2');
  98  |       await focus.next.click();
  99  |       await expect(focus.step).toHaveAttribute('data-value', '2');
  100 |       await focus.level('junior').click();
  101 |       await focus.save.click();
  102 |       await expect(focus.gate).toBeHidden();
  103 |       await expect(shell.sidebar).toBeVisible();
  104 |       await expect(dashboard.root).toBeVisible();
  105 |       // The first run was activity, so the dashboard tour starts right away.
  106 |       await expect(tour.overlay).toHaveAttribute('data-key', 'today');
  107 | 
  108 |       // 2. The focus summary in dash-ready counts the ticked topics
  109 |       await expect(focus.summary).toHaveAttribute('data-value', '2');
  110 |       await expect(focus.skipped).toHaveCount(0);
  111 |       // The saved focus is JSON {track, level, topics, scope} (test-ids.md, qa-hub-focus).
  112 |       const saved = JSON.parse((await readStorage(page, 'qa-hub-focus')) ?? '{}') as {
  113 |         level?: string;
  114 |         topics?: string[];
  115 |       };
  116 |       expect(saved.level).toBe('junior');
  117 |       expect([...(saved.topics ?? [])].sort()).toEqual([...picked].sort());
  118 | 
  119 |       // 3. Reload: the focus is kept, the wizard does not come back
  120 |       await page.reload();
  121 |       await expect(focus.summary).toHaveAttribute('data-value', '2');
  122 |       await expect(focus.gate).toBeHidden();
  123 |     },
  124 |   );
  125 | });
  126 | 
  127 | test.describe('focus skip', () => {
  128 |   test.beforeEach(async ({ dashboard, quiz, focus }) => {
  129 |     await dashboard.goto();
  130 |     await focus.openAfterFirstRun(quiz);
  131 |     // Skip exists on step 2 only.
  132 |     await focus.toLevelStep();
  133 |   });
  134 | 
  135 |   test(
  136 |     'skip closes the gate, shows the dashboard with the shell and the skipped line',
  137 |     { tag: ['@REQ-GEN-12'] },
  138 |     async ({ page, dashboard, shell, focus, tour }) => {
  139 |       // 1. The wizard is open on step 2
  140 |       await expect(focus.gate).toBeVisible();
```