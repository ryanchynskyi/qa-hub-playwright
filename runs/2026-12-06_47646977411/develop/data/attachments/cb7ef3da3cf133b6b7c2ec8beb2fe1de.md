# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/plan-onboarding.spec.ts >> PLAN-03 onboarding and the add-date tile >> with an active interview step 2 has no date block
- Location: tests/e2e/plan-onboarding.spec.ts:73:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByTestId('focus-topic').first()

```

# Page snapshot

```yaml
- generic [ref=f1e2]:
  - link "Перейти до вмісту" [ref=f1e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=f1e4]:
    - complementary "Бічна панель" [ref=f1e5]:
      - 'link "qa-hub: QA Interview Hub, дашборд" [ref=f1e6] [cursor=pointer]':
        - /url: /dash
        - generic [ref=f1e9]: qa-hub
      - navigation "Бічне меню" [ref=f1e10]:
        - generic [ref=f1e11]:
          - link "Головна" [ref=f1e12] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=f1e14] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=f1e16] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=f1e18] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=f1e20] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=f1e22] [cursor=pointer]:
            - /url: /stats
        - generic [ref=f1e24]:
          - paragraph [ref=f1e25]: Спільнота
          - link "Лідери" [ref=f1e26] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=f1e28] [cursor=pointer]:
            - /url: /games
            - generic [ref=f1e29]: Ігри
            - generic [ref=f1e30]: нове
          - button "AI скоро" [ref=f1e32] [cursor=pointer]
      - generic [ref=f1e34]:
        - button "Підтримати автора" [ref=f1e35] [cursor=pointer]
        - button "Допомога й відгук" [ref=f1e40] [cursor=pointer]
        - group "Мова" [ref=f1e43]:
          - button "UA" [pressed] [ref=f1e44] [cursor=pointer]
          - button "EN" [ref=f1e45] [cursor=pointer]
        - generic [ref=f1e46]:
          - 'link "PW Tester: Профіль" [ref=f1e47] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=f1e48]: PT
            - generic [ref=f1e49]: PW Tester
            - generic [ref=f1e51]: pw-5623ef13@example.test
          - button "Вийти" [ref=f1e52] [cursor=pointer]
    - generic [ref=f1e55]:
      - banner [ref=f1e57]:
        - 'button "Вигляд: тема й доступність" [ref=f1e60] [cursor=pointer]'
      - main [ref=f1e65]:
        - generic [ref=f1e66]:
          - generic [ref=f1e67]:
            - heading "Почнімо" [level=1] [ref=f1e68]
            - generic [ref=f1e69]: Зроблено 1 з 3
          - generic [ref=f1e70]:
            - link "Співбесіда 9 грудня, через 3 дні, план, день 1 з 3" [ref=f1e71] [cursor=pointer]:
              - /url: /plan
              - generic [aria-hidden] [ref=f1e72]:
                - generic [ref=f1e73]: Співбесіда 09.12
                - generic [ref=f1e74]: через 3 дні
                - generic [ref=f1e75]: План ›
              - generic [aria-hidden] [ref=f1e76]:
                - generic [ref=f1e77]: "06.12"
                - generic [ref=f1e80]: "07.12"
                - generic [ref=f1e83]: "08.12"
            - region [ref=f1e86]:
              - paragraph [ref=f1e87]: Три кроки до плану підготовки
              - list [ref=f1e88]:
                - listitem [ref=f1e89]:
                  - link "Пройди перший тест ~5 хв · покаже слабкі теми" [ref=f1e90] [cursor=pointer]:
                    - /url: /quiz?pick=1
                    - generic [aria-hidden] [ref=f1e91]: "1"
                    - generic [ref=f1e92]:
                      - generic [ref=f1e93]: Пройди перший тест
                      - generic [ref=f1e94]: ~5 хв · покаже слабкі теми
                    - generic [aria-hidden] [ref=f1e95]: ›
                - listitem [ref=f1e96]:
                  - 'link "Обери теми співбесіди 3–5 тем: SQL, API, Playwright…" [ref=f1e97] [cursor=pointer]':
                    - /url: /dash?focus=edit
                    - generic [aria-hidden] [ref=f1e98]: "2"
                    - generic [ref=f1e99]:
                      - generic [ref=f1e100]: Обери теми співбесіди
                      - generic [ref=f1e101]: "3–5 тем: SQL, API, Playwright…"
                    - generic [aria-hidden] [ref=f1e102]: ›
                - listitem [ref=f1e103]:
                  - link "Додай дату співбесіди Складемо план по днях готово" [ref=f1e104] [cursor=pointer]:
                    - /url: /profile/interview
                    - generic [aria-hidden] [ref=f1e105]: ✓
                    - generic [ref=f1e106]:
                      - generic [ref=f1e107]: Додай дату співбесіди
                      - generic [ref=f1e108]: Складемо план по днях
                    - generic [ref=f1e109]: готово
                    - generic [aria-hidden] [ref=f1e110]: ›
            - region [ref=f1e111]:
              - paragraph [ref=f1e112]:
                - generic [ref=f1e113]: План · день 1 з 3
                - generic [ref=f1e114]: ~30 хв
              - paragraph [ref=f1e115]: "Playwright: 30 питань"
              - link "ПОЧАТИ" [ref=f1e116] [cursor=pointer]:
                - /url: /plan/day?d=2026-12-06
                - text: ПОЧАТИ
                - generic [aria-hidden] [ref=f1e117]: →
            - generic [ref=f1e118]:
              - paragraph [ref=f1e119]: ТВІЙ ТИЖДЕНЬ
              - paragraph [ref=f1e128]: Готовність, точність і слабкі теми з’являться тут після першого тесту.
          - region [ref=f1e129]:
            - generic [ref=f1e130]:
              - paragraph [ref=f1e132]: Крок 1 / 2
              - button "Закрити" [ref=f1e134] [cursor=pointer]
            - progressbar "Крок 1 / 2" [ref=f1e137]
            - generic [ref=f1e140]:
              - generic [ref=f1e141]:
                - heading "Що вчимо?" [active] [level=2] [ref=f1e142]
                - paragraph [ref=f1e143]: Тести й картки будуть з цих тем. Змінити можна будь-⁠коли.
              - generic [ref=f1e144]:
                - paragraph [ref=f1e145]: Готові набори
                - radiogroup "Готові набори" [ref=f1e146]:
                  - radio "Manual-база 5 тем · 681 питання" [ref=f1e147] [cursor=pointer]:
                    - generic [ref=f1e149]:
                      - generic [ref=f1e150]: Manual-база
                      - generic [ref=f1e151]: 5 тем · 681 питання
                  - radio "Automation + Playwright 9 тем · 1066 питань" [ref=f1e152] [cursor=pointer]:
                    - generic [ref=f1e154]:
                      - generic [ref=f1e155]: Automation + Playwright
                      - generic [ref=f1e156]: 9 тем · 1066 питань
                  - radio "Усе 20 тем · 1799 питань" [ref=f1e157] [cursor=pointer]:
                    - generic [ref=f1e159]:
                      - generic [ref=f1e160]: Усе
                      - generic [ref=f1e161]: 20 тем · 1799 питань
              - button "Обрати теми самостійно 20" [ref=f1e162] [cursor=pointer]:
                - generic [ref=f1e163]: Обрати теми самостійно
                - generic [ref=f1e164]: "20"
                - generic [aria-hidden] [ref=f1e165]: ›
              - button "Пропустити" [ref=f1e166] [cursor=pointer]
            - generic [ref=f1e168]:
              - paragraph [ref=f1e169]:
                - generic [ref=f1e170]: Обери хоча б одну тему
                - generic [ref=f1e171]: усього 20 тем
              - button "Далі" [disabled] [ref=f1e172]
      - contentinfo [ref=f1e173]:
        - generic [ref=f1e174]:
          - generic [ref=f1e175]:
            - link "qa-hub" [ref=f1e176] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=f1e179]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=f1e180]:
              - link "Telegram-канал" [ref=f1e181] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=f1e184] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=f1e185]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=f1e186]:
                - button "UA" [pressed] [ref=f1e187] [cursor=pointer]
                - button "EN" [ref=f1e188] [cursor=pointer]
          - navigation "Акаунт" [ref=f1e189]:
            - paragraph [ref=f1e190]: Акаунт
            - link "Профіль" [ref=f1e191] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=f1e192] [cursor=pointer]:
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