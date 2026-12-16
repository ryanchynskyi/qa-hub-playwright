# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/onboarding.spec.ts >> focus skip >> skip closes the gate, shows the dashboard with the shell and the skipped line
- Location: tests/e2e/onboarding.spec.ts:135:3

# Error details

```
Test timeout of 30000ms exceeded while running "beforeEach" hook.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByTestId('focus-topic').first()

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - main [active] [ref=e4]:
    - region [ref=e5]:
      - generic [ref=e6]:
        - 'link "qa-hub: QA Interview Hub, дашборд" [ref=e8] [cursor=pointer]':
          - /url: /dash
          - generic [ref=e16]: qa-hub
        - paragraph [ref=e17]: Крок 1 / 2
      - progressbar "Крок 1 / 2" [ref=e19]
      - generic [ref=e22]:
        - generic [ref=e23]:
          - heading "Що вчимо?" [level=1] [ref=e24]
          - paragraph [ref=e25]: Тести й картки будуть з цих тем. Змінити можна будь-⁠коли.
        - generic [ref=e26]:
          - paragraph [ref=e27]: Готові набори
          - radiogroup "Готові набори" [ref=e28]:
            - radio "Manual-база 5 тем · 870 питань" [ref=e29] [cursor=pointer]:
              - generic [ref=e31]:
                - generic [ref=e32]: Manual-база
                - generic [ref=e33]: 5 тем · 870 питань
            - radio "Automation + Playwright 9 тем · 1414 питань" [ref=e34] [cursor=pointer]:
              - generic [ref=e36]:
                - generic [ref=e37]: Automation + Playwright
                - generic [ref=e38]: 9 тем · 1414 питань
            - radio "Усе 20 тем · 2584 питання" [ref=e39] [cursor=pointer]:
              - generic [ref=e41]:
                - generic [ref=e42]: Усе
                - generic [ref=e43]: 20 тем · 2584 питання
        - button "Обрати теми самостійно 20" [ref=e44] [cursor=pointer]:
          - generic [ref=e45]: Обрати теми самостійно
          - generic [ref=e46]: "20"
          - generic [aria-hidden] [ref=e47]: ›
        - button "Пропустити" [ref=e48] [cursor=pointer]
      - generic [ref=e50]:
        - paragraph [ref=e51]:
          - generic [ref=e52]: Обери хоча б одну тему
          - generic [ref=e53]: усього 20 тем
        - button "Далі" [disabled] [ref=e54]
  - status
```

# Test source

```ts
  1  | import { expect, type Locator, type Page } from '@playwright/test';
  2  | import { byTestId } from '../helpers/locators';
  3  | import type { QuizPage } from '../pages/quiz-page';
  4  | 
  5  | /**
  6  |  * First visit (`focus-gate`, replaces the shell): the guest home, then, after the 5-question first
  7  |  * run, the focus wizard, and what the wizard leaves on the dashboard. Two steps: topics
  8  |  * (`focus-next`, disabled until one is ticked), then level (`focus-save`, `focus-skip`).
  9  |  * Steps change ~300 ms after a click: assert, never read.
  10 |  */
  11 | export class FocusWizard {
  12 |   readonly gate: Locator;
  13 |   readonly home: Locator;
  14 |   readonly homeStart: Locator;
  15 |   readonly firstRunSetup: Locator;
  16 |   readonly step: Locator;
  17 |   readonly next: Locator;
  18 |   readonly back: Locator;
  19 |   readonly save: Locator;
  20 |   readonly skip: Locator;
  21 |   readonly total: Locator;
  22 |   readonly summary: Locator;
  23 |   readonly skipped: Locator;
  24 |   readonly topics: Locator;
  25 |   readonly search: Locator;
  26 |   readonly topicsMore: Locator;
  27 |   /** Topics ticked on the topics step (`data-state` = on). */
  28 |   readonly ticked: Locator;
  29 |   readonly setupOpen: Locator;
  30 | 
  31 |   constructor(readonly page: Page) {
  32 |     this.gate = page.getByTestId('focus-gate');
  33 |     this.home = page.getByTestId('guest-home');
  34 |     this.homeStart = byTestId(page, 'guest-home-start', 'hero');
  35 |     this.firstRunSetup = page.getByTestId('first-run-setup');
  36 |     this.step = page.getByTestId('focus-step');
  37 |     this.next = page.getByTestId('focus-next');
  38 |     this.back = page.getByTestId('focus-back');
  39 |     this.save = page.getByTestId('focus-save');
  40 |     this.skip = page.getByTestId('focus-skip');
  41 |     this.total = page.getByTestId('focus-total');
  42 |     this.summary = page.getByTestId('focus-summary');
  43 |     this.skipped = page.getByTestId('focus-skipped');
  44 |     this.topics = page.getByTestId('focus-topic');
  45 |     this.search = page.getByTestId('focus-search');
  46 |     this.topicsMore = page.getByTestId('focus-topics-more');
  47 |     this.ticked = page.locator('[data-testid="focus-topic"][data-state="on"]');
  48 |     this.setupOpen = page.getByTestId('focus-setup-open');
  49 |   }
  50 | 
  51 |   level = (key: 'junior' | 'middle' | 'senior') => byTestId(this.page, 'focus-level', key);
  52 |   topic = (id: string) => byTestId(this.page, 'focus-topic', id);
  53 | 
  54 |   /** Step 1 to step 2: ticks the first listed topic (or the given one) and clicks next. */
  55 |   async toLevelStep(topicId?: string): Promise<void> {
> 56 |     await (topicId ? this.topic(topicId) : this.topics.first()).click();
     |                                                                 ^ Error: locator.click: Test timeout of 30000ms exceeded.
  57 |     await this.next.click();
  58 |     await expect(this.step).toHaveAttribute('data-value', '2');
  59 |   }
  60 | 
  61 |   /**
  62 |    * From the guest home: the first run (5 questions, all skipped), then `first-run-setup` on its
  63 |    * results. The wizard opens only this way: the app keeps it in memory, not in storage.
  64 |    */
  65 |   async openAfterFirstRun(quiz: QuizPage): Promise<void> {
  66 |     await this.homeStart.click();
  67 |     await expect(quiz.progress).toHaveAttribute('data-total', '5');
  68 |     for (let i = 0; i < 5; i++) {
  69 |       await quiz.skipQuestion();
  70 |       await quiz.goNext();
  71 |     }
  72 |     await this.firstRunSetup.click();
  73 |     await expect(this.step).toBeVisible();
  74 |   }
  75 | }
  76 | 
```