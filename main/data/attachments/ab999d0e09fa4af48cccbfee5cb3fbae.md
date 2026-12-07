# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/plan-onboarding.spec.ts >> PLAN-03 onboarding and the add-date tile >> Done with a date saves the focus and an interview
- Location: tests/e2e/plan-onboarding.spec.ts:21:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[data-testid="focus-topic"][data-key="playwright"]')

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
          - button "AI скоро" [ref=e32] [cursor=pointer]
      - generic [ref=e34]:
        - button "Підтримати автора" [ref=e35] [cursor=pointer]
        - button "Допомога й відгук" [ref=e40] [cursor=pointer]
        - group "Мова" [ref=e43]:
          - button "UA" [pressed] [ref=e44] [cursor=pointer]
          - button "EN" [ref=e45] [cursor=pointer]
        - generic [ref=e46]:
          - 'link "PW Tester: Профіль" [ref=e47] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e48]: PT
            - generic [ref=e49]: PW Tester
            - generic [ref=e51]: pw-6205859e@example.test
          - button "Вийти" [ref=e52] [cursor=pointer]
    - generic [ref=e55]:
      - banner [ref=e57]:
        - 'button "Вигляд: тема й доступність" [ref=e60] [cursor=pointer]'
      - main [ref=e65]:
        - generic [ref=e66]:
          - generic [ref=e67]:
            - heading "Почнімо" [level=1] [ref=e68]
            - generic [ref=e69]: Зроблено 0 з 3
          - generic [ref=e70]:
            - region [ref=e71]:
              - paragraph [ref=e72]: Три кроки до плану підготовки
              - list [ref=e73]:
                - listitem [ref=e74]:
                  - link "Пройди перший тест ~5 хв · покаже слабкі теми" [ref=e75] [cursor=pointer]:
                    - /url: /quiz?pick=1
                    - generic [aria-hidden] [ref=e76]: "1"
                    - generic [ref=e77]:
                      - generic [ref=e78]: Пройди перший тест
                      - generic [ref=e79]: ~5 хв · покаже слабкі теми
                    - generic [aria-hidden] [ref=e80]: ›
                - listitem [ref=e81]:
                  - 'link "Обери теми співбесіди 3–5 тем: SQL, API, Playwright…" [ref=e82] [cursor=pointer]':
                    - /url: /dash?focus=edit
                    - generic [aria-hidden] [ref=e83]: "2"
                    - generic [ref=e84]:
                      - generic [ref=e85]: Обери теми співбесіди
                      - generic [ref=e86]: "3–5 тем: SQL, API, Playwright…"
                    - generic [aria-hidden] [ref=e87]: ›
                - listitem [ref=e88]:
                  - link "Додай дату співбесіди Складемо план по днях" [ref=e89] [cursor=pointer]:
                    - /url: /profile/interview
                    - generic [aria-hidden] [ref=e90]: "3"
                    - generic [ref=e91]:
                      - generic [ref=e92]: Додай дату співбесіди
                      - generic [ref=e93]: Складемо план по днях
                    - generic [aria-hidden] [ref=e94]: ›
            - region [ref=e95]:
              - paragraph [ref=e96]:
                - generic [ref=e97]: Наступний крок
                - generic [ref=e98]: ~5 хв
              - paragraph [ref=e99]: Перший тест
              - paragraph [ref=e100]: Обери тему і відповідай
              - link "ПОЧАТИ" [ref=e101] [cursor=pointer]:
                - /url: /quiz?pick=1
                - text: ПОЧАТИ
                - generic [aria-hidden] [ref=e102]: →
            - generic [ref=e103]:
              - paragraph [ref=e104]: ТВІЙ ТИЖДЕНЬ
              - paragraph [ref=e113]: Готовність, точність і слабкі теми з’являться тут після першого тесту.
          - region [ref=e114]:
            - generic [ref=e115]:
              - paragraph [ref=e117]: Крок 1 / 2
              - button "Закрити" [ref=e119] [cursor=pointer]
            - progressbar "Крок 1 / 2" [ref=e122]
            - generic [ref=e125]:
              - generic [ref=e126]:
                - heading "Що вчимо?" [active] [level=2] [ref=e127]
                - paragraph [ref=e128]: Тести й картки будуть з цих тем. Змінити можна будь-⁠коли.
              - generic [ref=e129]:
                - paragraph [ref=e130]: Готові набори
                - radiogroup "Готові набори" [ref=e131]:
                  - radio "Manual-база 5 тем · 681 питання" [ref=e132] [cursor=pointer]:
                    - generic [ref=e134]:
                      - generic [ref=e135]: Manual-база
                      - generic [ref=e136]: 5 тем · 681 питання
                  - radio "Automation + Playwright 9 тем · 1066 питань" [ref=e137] [cursor=pointer]:
                    - generic [ref=e139]:
                      - generic [ref=e140]: Automation + Playwright
                      - generic [ref=e141]: 9 тем · 1066 питань
                  - radio "Усе 20 тем · 1799 питань" [ref=e142] [cursor=pointer]:
                    - generic [ref=e144]:
                      - generic [ref=e145]: Усе
                      - generic [ref=e146]: 20 тем · 1799 питань
              - button "Обрати теми самостійно 20" [ref=e147] [cursor=pointer]:
                - generic [ref=e148]: Обрати теми самостійно
                - generic [ref=e149]: "20"
                - generic [aria-hidden] [ref=e150]: ›
              - button "Пропустити" [ref=e151] [cursor=pointer]
            - generic [ref=e153]:
              - paragraph [ref=e154]:
                - generic [ref=e155]: Обери хоча б одну тему
                - generic [ref=e156]: усього 20 тем
              - button "Далі" [disabled] [ref=e157]
      - contentinfo [ref=e158]:
        - generic [ref=e159]:
          - generic [ref=e160]:
            - link "qa-hub" [ref=e161] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e164]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e165]:
              - link "Telegram-канал" [ref=e166] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e169] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e170]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e171]:
                - button "UA" [pressed] [ref=e172] [cursor=pointer]
                - button "EN" [ref=e173] [cursor=pointer]
          - navigation "Акаунт" [ref=e174]:
            - paragraph [ref=e175]: Акаунт
            - link "Профіль" [ref=e176] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e177] [cursor=pointer]:
              - /url: /privacy.html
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