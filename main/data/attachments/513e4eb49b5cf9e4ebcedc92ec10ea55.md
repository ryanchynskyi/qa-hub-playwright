# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/quiz-feedback.spec.ts >> Quiz: feedback after the verdict >> The correct-answer share appears only after the verdict
- Location: tests/e2e/quiz-feedback.spec.ts:16:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('quiz-feedback').getByTestId('quiz-stat')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByTestId('quiz-feedback').getByTestId('quiz-stat') with timeout 5000ms
  - waiting for getByTestId('quiz-feedback').getByTestId('quiz-stat')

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
    - /url: /login?next=%2Fquiz%2Fcypress
- main:
  - heading "Тести" [level=1]
  - link "Закрити":
    - /url: /dash
  - paragraph:
    - text: Тести · Cypress · Черга команд
    - 'button "Змінити тему: Cypress"': Змінити тему
  - text: 1 / 10 Pass 1 · Fail 0 · Skipped 0
  - button "Завершити"
  - text: Питання 1 / 10 · Middle
  - heading "Як передати звичайний JavaScript-об'єкт у ланцюжок Cypress, щоб перевірити його властивість через should?" [level=2]
  - text: Черга команд · Middle
  - group "Варіанти відповіді":
    - button "1 cy.as(user).its('role').should('eq', 'admin')" [disabled]
    - button "2 cy.invoke(user, 'role').should('eq', 'admin')" [disabled]
    - button "3 cy.get(user).its('role').should('eq', 'admin')" [disabled]
    - button "4 cy.wrap(user).its('role').should('eq', 'admin') (правильна відповідь) Твоя відповідь" [disabled] [pressed]
  - button "Чому не інші (3)"
  - status: Правильно
  - text: Правильно +10 XP cy.wrap() передає значення (об'єкт, масив, Promise) в ланцюжок як subject, далі працюють its, invoke і should. cy.get приймає селектор або аліас, а не об'єкт, as() лише називає subject, а invoke викликається на subject, а не приймає його аргументом.
  - 'link "Теорія: Черга команд і асинхронність →"':
    - /url: /kb/cypress/cy-1
  - group "Оцінити питання":
    - button "Гарне питання"
    - button "Погане питання"
    - text: ·
  - button "Коментарі · 0"
  - button "Далі"
  - paragraph: 1–4 відповідь · S пропустити · ↵ далі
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
  - paragraph: Клавіші 1–4 відповідь · S або 0 пропуск · Enter далі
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
  1  | // spec: specs/phase2-quiz.md
  2  | // seed: tests/seed.spec.ts
  3  | import { expect, test } from '../../src/fixtures';
  4  | import { QUESTION_STAT_MIN } from '../../src/api/schemas';
  5  | 
  6  | test.describe('Quiz: feedback after the verdict', () => {
  7  |   test.beforeEach(async ({ quiz, catalog }) => {
  8  |     // Not a course topic: the course specs answer those questions in parallel and move `stat`.
  9  |     const section = catalog.sections.find(
  10 |       (s) => s.questionCount > 0 && s.topicId !== 'playwright' && s.topicId !== 'api',
  11 |     );
  12 |     if (!section) throw new Error('No section with questions in the catalog');
  13 |     await quiz.goto(section.id);
  14 |   });
  15 | 
  16 |   test(
  17 |     'The correct-answer share appears only after the verdict',
  18 |     { tag: ['@REQ-QUIZ-09'] },
  19 |     async ({ quiz, api }) => {
  20 |       // 1. Guest starts a run; seed QUESTION_STAT_MIN first answers of that question through the API
  21 |       await quiz.startRun();
  22 |       const id = await quiz.currentQuestionId();
  23 |       for (let i = 0; i < QUESTION_STAT_MIN; i++) {
  24 |         await api.checkAnswer(id, 0, undefined, true);
  25 |       }
  26 |       await expect(quiz.feedback).toHaveCount(0);
  27 |       await expect(quiz.stat).toHaveCount(0);
  28 | 
  29 |       // 2. Answer in the UI
  30 |       await quiz.answerCorrectly(api);
> 31 |       await expect(quiz.stat).toBeVisible();
     |                               ^ Error: expect(locator).toBeVisible() failed
  32 | 
  33 |       // 3. The shown share equals the API aggregate (a skip check does not change it)
  34 |       const { stat } = await api.checkAnswer(id, null);
  35 |       expect(stat, 'stat after the threshold').toBeDefined();
  36 |       await expect(quiz.stat).toHaveAttribute('data-value', String(stat!.pct));
  37 |       await expect(quiz.stat).toContainText(`${stat!.pct}`);
  38 |       await expect(quiz.stat).toContainText('%');
  39 |     },
  40 |   );
  41 | 
  42 |   test(
  43 |     'The comments button appears only after the verdict',
  44 |     { tag: ['@REQ-QUIZ-19'] },
  45 |     async ({ quiz, api }) => {
  46 |       // 1. Guest starts a run and looks at the first question
  47 |       await quiz.startRun();
  48 |       const id = await quiz.currentQuestionId();
  49 |       await expect(quiz.commentsOpen).toHaveCount(0);
  50 | 
  51 |       // 2. Answer the question
  52 |       await quiz.answerCorrectly(api);
  53 |       await expect(quiz.commentsOpen).toBeVisible();
  54 |       await expect(quiz.next).toBeVisible();
  55 | 
  56 |       // 3. The count on the button equals the API total
  57 |       const total = (await api.comments(id)).length;
  58 |       await expect(quiz.commentsOpen).toHaveAttribute('data-value', String(total));
  59 |     },
  60 |   );
  61 | });
  62 | 
```