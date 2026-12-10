# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/plan-onboarding.spec.ts >> PLAN-03 onboarding and the add-date tile >> the add-date tile leads to the form and is gone after adding; never for a guest
- Location: tests/e2e/plan-onboarding.spec.ts:96:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('dash-add-date')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByTestId('dash-add-date') with timeout 5000ms
  - waiting for getByTestId('dash-add-date')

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
    - text: PW Tester pw-c1be27a7@example.test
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
  6   | import { InterviewPage } from '../../src/pages/interview-page';
  7   | 
  8   | // spec: specs/phase2-plan.md
  9   | // seed: tests/seed.spec.ts
  10  | 
  11  | /** The focus is device-local (test-ids.md, `qa-hub-focus`); a reload would restore `skipped`. */
  12  | async function expectFocus(page: Page, topicId: string, level: string): Promise<void> {
  13  |   const saved = JSON.parse((await readStorage(page, 'qa-hub-focus')) ?? '{}') as {
  14  |     level?: string;
  15  |     topics?: string[];
  16  |   };
  17  |   expect(saved).toMatchObject({ level, topics: [topicId] });
  18  | }
  19  | 
  20  | test.describe('PLAN-03 onboarding and the add-date tile', () => {
  21  |   test(
  22  |     'Done with a date saves the focus and an interview',
  23  |     { tag: ['@REQ-PLAN-03'] },
  24  |     async ({ authedPage, user, api, catalog, focus, interview, dashboard }) => {
  25  |       const topicId = catalog.topics[0]!.id;
  26  |       // 1. On /dash open the focus setup, pick a topic, next
  27  |       await focus.setupOpen.click();
  28  |       await focus.toLevelStep(topicId);
  29  |       await expect(interview.onboard).toBeVisible();
  30  | 
  31  |       // 2. Pick in3, 15 minutes and senior
  32  |       await interview.chip('in3').click();
  33  |       await interview.minutes(15).click();
  34  |       await focus.level('senior').click();
  35  |       await expect(interview.onboardSum).toHaveAttribute('data-value', localDate(3));
  36  | 
  37  |       // 3. Save
  38  |       await focus.save.click();
  39  |       await expect(dashboard.root).toHaveAttribute('data-state', 'plan');
  40  |       const { active } = await api.interviews(user.token);
  41  |       expect(active?.date).toBe(localDate(3));
  42  |       expect(active?.minutesPerDay).toBe(15);
  43  |       expect(active?.level).toBe('senior');
  44  |       const chapters = catalog.chapters.filter((c) => c.topicId === topicId).map((c) => c.id);
  45  |       expect([...(active?.chapterIds ?? [])].sort()).toEqual(chapters.sort());
  46  |       await expectFocus(authedPage, topicId, 'senior');
  47  |       await expect(authedPage).toHaveURL(/\/dash$/);
  48  |     },
  49  |   );
  50  | 
  51  |   test(
  52  |     'Done without a date saves only the focus',
  53  |     { tag: ['@REQ-PLAN-03'] },
  54  |     async ({ authedPage, user, api, catalog, focus, interview, dashboard }) => {
  55  |       const topicId = catalog.topics[0]!.id;
  56  |       // 1. Reach step 2 and save without picking a date
  57  |       await focus.setupOpen.click();
  58  |       await focus.toLevelStep(topicId);
  59  |       await expect(interview.onboard).toBeVisible();
  60  |       await expect(interview.onboardSum).toHaveCount(0);
  61  |       await focus.save.click();
  62  | 
  63  |       // 2. The wizard is closed, no interview exists, the add-date tile is offered
  64  |       await expect(focus.step).toHaveCount(0);
  65  |       await expect(dashboard.addDate).toBeVisible();
  66  |       await expect(dashboard.root).not.toHaveAttribute('data-state', 'plan');
  67  |       expect((await api.interviews(user.token)).active).toBeNull();
  68  |       await expectFocus(authedPage, topicId, 'middle');
  69  |       await expect(authedPage).toHaveURL(/\/dash$/);
  70  |     },
  71  |   );
  72  | 
  73  |   test(
  74  |     'with an active interview step 2 has no date block',
  75  |     { tag: ['@REQ-PLAN-03'] },
  76  |     async ({ authedPage, user, api, catalog, focus, interview, dashboard }) => {
  77  |       // 1. Arrange an interview, open /dash, open the setup, pick a topic, next
  78  |       await api.createInterview(user.token, {
  79  |         date: localDate(3),
  80  |         level: 'middle',
  81  |         chapterIds: catalog.chapters
  82  |           .filter((c) => c.topicId === catalog.topics[0]!.id)
  83  |           .map((c) => c.id),
  84  |         minutesPerDay: 30,
  85  |       });
  86  |       await dashboard.goto();
  87  |       await focus.setupOpen.click();
  88  |       await focus.toLevelStep();
  89  |       await expect(focus.level('middle')).toBeVisible();
  90  |       await expect(focus.save).toBeVisible();
  91  |       await expect(interview.onboard).toHaveCount(0);
  92  |       await expect(authedPage).toHaveURL(/\/dash$/);
  93  |     },
  94  |   );
  95  | 
  96  |   test(
  97  |     'the add-date tile leads to the form and is gone after adding; never for a guest',
  98  |     { tag: ['@REQ-PLAN-03'] },
  99  |     async ({ page, secondPage, catalog }) => {
  100 |       // `page` stays the guest; the signed-in side is `secondPage` (same user, another context).
  101 |       const signedDash = new DashboardPage(secondPage);
  102 |       const signedInterview = new InterviewPage(secondPage);
  103 | 
  104 |       // 1. Signed in without an interview: the tile leads to the form
  105 |       await signedDash.goto();
> 106 |       await expect(signedDash.addDate).toBeVisible();
      |                                        ^ Error: expect(locator).toBeVisible() failed
  107 |       await signedDash.addDateLink.click();
  108 |       await expect(secondPage).toHaveURL(/\/profile\/interview$/);
  109 | 
  110 |       // 2. Add an interview through the form (in3: tomorrow would make the dashboard «finish») and open /dash
  111 |       await signedInterview.chip('in3').click();
  112 |       await signedInterview.toggleTopic(catalog.topics[0]!.id);
  113 |       await signedInterview.save.click();
  114 |       await expect(secondPage).toHaveURL(/\/plan$/);
  115 |       await signedDash.goto();
  116 |       await expect(signedDash.root).toHaveAttribute('data-state', 'plan');
  117 |       await expect(signedDash.addDate).toHaveCount(0);
  118 | 
  119 |       // 3. A guest never gets the tile
  120 |       const guestDash = new DashboardPage(page);
  121 |       await guestDash.goto();
  122 |       await expect(guestDash.root).toBeVisible();
  123 |       await expect(guestDash.addDate).toHaveCount(0);
  124 |     },
  125 |   );
  126 | });
  127 | 
```