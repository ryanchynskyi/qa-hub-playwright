# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/interview.spec.ts >> PLAN-01 add an interview >> the boundary dates tomorrow and today+7 are accepted, today and today+8 refused in the form
- Location: tests/e2e/interview.spec.ts:64:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('interview-date-error')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByTestId('interview-date-error') with timeout 5000ms
  - waiting for getByTestId('interview-date-error')

```

```yaml
- main:
  - region "Нова співбесіда":
    - link "Скасувати":
      - /url: /profile
    - paragraph: Профіль · нова співбесіда
    - heading "Нова співбесіда" [level=1]
    - paragraph: Готовність і тести рахуватимемо лише з обраних тем.
    - paragraph: 01 · Коли співбесіда
    - text: Дата 15.12.2026
    - textbox "Дата 15.12.2026": 2026-12-15
    - paragraph: Дату можна обрати від завтра і до двох тижнів уперед.
    - group "Швидкий вибір дати":
      - button "завтра"
      - button "через 3 дні"
      - button "через тиждень"
      - button "через 2 тижні"
    - paragraph: До співбесіди 8 днів · рахуємо у твоєму часовому поясі
    - paragraph: 02 · Скільки часу на день
    - group "Скільки часу на день":
      - button "15 хв"
      - button "30 хв" [pressed]
      - button "1 год"
    - paragraph: "План вкладемо в цей час: спершу найслабші теми."
    - paragraph: 03 · Рівень
    - radiogroup "Рівень":
      - radio "Junior питання рівня junior"
      - radio "Middle junior і middle" [checked]
      - radio "Senior усі рівні, включно із senior"
    - paragraph: 04 · Що повторити
    - searchbox "Знайти тему або розділ"
    - checkbox "Playwright" [checked]
    - text: Playwright
    - button "Розділи теми Playwright" [pressed]
    - checkbox "Cypress"
    - text: Cypress
    - button "Розділи теми Cypress"
    - checkbox "TypeScript"
    - text: TypeScript
    - button "Розділи теми TypeScript"
    - checkbox "QA Fundamentals"
    - text: QA Fundamentals
    - button "Розділи теми QA Fundamentals"
    - checkbox "SQL"
    - text: SQL
    - button "Розділи теми SQL"
    - checkbox "API"
    - text: API
    - button "Розділи теми API"
    - checkbox "System Design"
    - text: System Design
    - button "Розділи теми System Design"
    - checkbox "Patterns"
    - text: Patterns
    - button "Розділи теми Patterns"
    - button "ще 12 тем"
    - text: Playwright обрано 12 з 12
    - button "обрати всі"
    - checkbox "Архітектура і ізоляція 4" [checked]
    - text: Архітектура і ізоляція 4
    - checkbox "Browser, Context, Page 5" [checked]
    - text: Browser, Context, Page 5
    - checkbox "Локатори 19" [checked]
    - text: Локатори 19
    - checkbox "Auto-waiting і web-first асерти 26" [checked]
    - text: Auto-waiting і web-first асерти 26
    - 'checkbox "Взаємодія: дії, вкладки, фрейми, файли, діалоги 21" [checked]'
    - text: "Взаємодія: дії, вкладки, фрейми, файли, діалоги 21"
    - checkbox "Фікстури й структура тестів 29" [checked]
    - text: Фікстури й структура тестів 29
    - 'checkbox "Мережа: route і моки 17" [checked]'
    - text: "Мережа: route і моки 17"
    - checkbox "API-тести в Playwright 24" [checked]
    - text: API-тести в Playwright 24
    - button "ще 4 розділи"
    - paragraph: Співбесіда 15.12 · Middle Обрано 12 розділів у 1 темі 187 питань
    - button "Зберегти →"
- status
```

# Test source

```ts
  1   | import type { Catalog } from '../../src/api/schemas';
  2   | import { expect, test } from '../../src/fixtures';
  3   | import { localDate } from '../../src/helpers/data';
  4   | 
  5   | // spec: specs/phase2-plan.md
  6   | // seed: tests/seed.spec.ts
  7   | 
  8   | /** A topic with at least `min` chapters and its chapter ids, taken from the catalog. */
  9   | function topicWith(catalog: Catalog, min: number, skip = 0) {
  10  |   const topics = catalog.topics
  11  |     .map((topic) => ({
  12  |       id: topic.id,
  13  |       chapterIds: catalog.chapters.filter((c) => c.topicId === topic.id).map((c) => c.id),
  14  |     }))
  15  |     .filter((topic) => topic.chapterIds.length >= min);
  16  |   const found = topics[skip];
  17  |   if (!found) throw new Error(`The catalog has no topic with ${min} chapters (skip ${skip})`);
  18  |   return found;
  19  | }
  20  | 
  21  | test.describe('PLAN-01 add an interview', () => {
  22  |   test(
  23  |     'a valid interview opens the plan and shows on the profile',
  24  |     { tag: ['@REQ-PLAN-01'] },
  25  |     async ({ authedPage, user, api, catalog, interview, plan }) => {
  26  |       const topic = topicWith(catalog, 1);
  27  |       const date = localDate(3);
  28  | 
  29  |       // 1. Open /profile/interview, pick in3, 60 minutes, senior and one topic
  30  |       await interview.goto();
  31  |       await interview.chip('in3').click();
  32  |       await interview.minutes(60).click();
  33  |       await interview.level('senior').click();
  34  |       await interview.toggleTopic(topic.id);
  35  |       await expect(interview.date).toHaveAttribute('data-value', date);
  36  |       await expect(interview.days).toHaveAttribute('data-value', '3');
  37  |       await expect(interview.save).toBeEnabled();
  38  |       await expect(interview.total).toHaveAttribute('data-value', String(topic.chapterIds.length));
  39  | 
  40  |       // 2. Click save
  41  |       await interview.save.click();
  42  |       await expect(authedPage).toHaveURL(/\/plan$/);
  43  |       await expect(plan.days).toHaveAttribute('data-value', '3');
  44  |       await expect(plan.minutes).toHaveAttribute('data-value', '60');
  45  |       await expect(plan.interview).toHaveAttribute('data-key', date);
  46  |       await expect(plan.interview).toHaveAttribute('data-value', 'senior');
  47  | 
  48  |       // 3. Open /profile
  49  |       await authedPage.goto('profile');
  50  |       await expect(interview.upcoming).toHaveAttribute('data-state', 'set');
  51  |       await expect(interview.upcoming).toHaveAttribute('data-value', date);
  52  |       await expect(interview.upcomingDays).toHaveAttribute('data-value', '3');
  53  | 
  54  |       // 4. The saved interview through the API
  55  |       const { active, past } = await api.interviews(user.token);
  56  |       expect(active?.date).toBe(date);
  57  |       expect(active?.level).toBe('senior');
  58  |       expect(active?.minutesPerDay).toBe(60);
  59  |       expect([...(active?.chapterIds ?? [])].sort()).toEqual([...topic.chapterIds].sort());
  60  |       expect(past).toEqual([]);
  61  |     },
  62  |   );
  63  | 
  64  |   test(
  65  |     'the boundary dates tomorrow and today+7 are accepted, today and today+8 refused in the form',
  66  |     { tag: ['@REQ-PLAN-01'] },
  67  |     async ({ authedPage, catalog, interview }) => {
  68  |       // 1. Open the form, pick one topic, fill today
  69  |       await interview.goto();
  70  |       await interview.toggleTopic(topicWith(catalog, 1).id);
  71  |       await interview.date.fill(localDate(0));
  72  |       await expect(interview.dateError).toBeVisible();
  73  |       await expect(interview.save).toBeDisabled();
  74  | 
  75  |       // 2. Fill today+8
  76  |       await interview.date.fill(localDate(8));
> 77  |       await expect(interview.dateError).toBeVisible();
      |                                         ^ Error: expect(locator).toBeVisible() failed
  78  |       await expect(interview.save).toBeDisabled();
  79  | 
  80  |       // 3. Fill tomorrow, then today+7
  81  |       await interview.date.fill(localDate(1));
  82  |       await expect(interview.dateError).toHaveCount(0);
  83  |       await expect(interview.save).toBeEnabled();
  84  |       await expect(interview.days).toHaveAttribute('data-value', '1');
  85  |       await interview.date.fill(localDate(7));
  86  |       await expect(interview.dateError).toHaveCount(0);
  87  |       await expect(interview.save).toBeEnabled();
  88  |       await expect(interview.days).toHaveAttribute('data-value', '7');
  89  |       await expect(authedPage).toHaveURL(/\/profile\/interview$/);
  90  |     },
  91  |   );
  92  | 
  93  |   test(
  94  |     'a guest opening the interview route is sent to the login with next',
  95  |     { tag: ['@REQ-PLAN-01'] },
  96  |     async ({ page, interview }) => {
  97  |       // 1. As a guest open /profile/interview
  98  |       await page.goto('profile/interview');
  99  |       await expect(page).toHaveURL(/\/login\?next=%2Fprofile%2Finterview$/);
  100 |       await expect(interview.root).toHaveCount(0);
  101 |     },
  102 |   );
  103 | 
  104 |   test(
  105 |     'the form is three steps on a phone, a reload on step 3 returns to step 1, and one page elsewhere',
  106 |     { tag: ['@REQ-PLAN-01', '@responsive'] },
  107 |     async ({ authedPage, catalog, interview, device }) => {
  108 |       const topic = topicWith(catalog, 1);
  109 |       const date = localDate(1);
  110 | 
  111 |       // 1. Open /profile/interview and fill the date with tomorrow
  112 |       await interview.goto();
  113 |       await interview.date.fill(date);
  114 | 
  115 |       // 2. A phone walks three steps (back, then a reload on step 3 loses the state); others see one page
  116 |       await interview.toTopics(device, date);
  117 | 
  118 |       // 3. Pick a topic and save: the app opens /plan
  119 |       await interview.toggleTopic(topic.id);
  120 |       await interview.save.click();
  121 |       await expect(authedPage).toHaveURL(/\/plan$/);
  122 |     },
  123 |   );
  124 | });
  125 | 
  126 | test.describe('PLAN-02 one active interview', () => {
  127 |   test(
  128 |     'a second interview asks before replacing and keep leaves the old one',
  129 |     { tag: ['@REQ-PLAN-02'] },
  130 |     async ({ authedPage, user, api, catalog, interview }) => {
  131 |       const topicA = topicWith(catalog, 1);
  132 |       const topicB = topicWith(catalog, 1, 1);
  133 |       const dateA = localDate(5);
  134 |       const dateB = localDate(2);
  135 | 
  136 |       // 1. Arrange the active interview A and open the form
  137 |       const a = await api.createInterview(user.token, {
  138 |         date: dateA,
  139 |         level: 'middle',
  140 |         chapterIds: topicA.chapterIds,
  141 |         minutesPerDay: 30,
  142 |       });
  143 |       await interview.goto();
  144 |       await expect(interview.replaces).toHaveAttribute('data-value', dateA);
  145 | 
  146 |       // 2. Pick date B and a topic, save
  147 |       await interview.date.fill(dateB);
  148 |       await interview.toggleTopic(topicB.id);
  149 |       await interview.save.click();
  150 |       await expect(interview.replace).toBeVisible();
  151 |       await expect(interview.replaceWas).toHaveAttribute('data-value', dateA);
  152 |       await expect(interview.replaceNext).toHaveAttribute('data-value', dateB);
  153 | 
  154 |       // 3. Keep the old one
  155 |       await interview.replaceKeep.click();
  156 |       await expect(interview.replace).toBeHidden();
  157 |       await expect(authedPage).toHaveURL(/\/profile\/interview$/);
  158 |       const { active } = await api.interviews(user.token);
  159 |       expect(active?.id).toBe(a.id);
  160 |       expect(active?.date).toBe(dateA);
  161 |     },
  162 |   );
  163 | 
  164 |   test(
  165 |     'Replace saves the new interview and the old one is no longer active',
  166 |     { tag: ['@REQ-PLAN-02'] },
  167 |     async ({ authedPage, user, api, catalog, interview, plan }) => {
  168 |       const topicA = topicWith(catalog, 1);
  169 |       const topicB = topicWith(catalog, 1, 1);
  170 |       const dateB = localDate(2);
  171 | 
  172 |       // 1. Arrange A, fill the form with B, save and confirm
  173 |       const a = await api.createInterview(user.token, {
  174 |         date: localDate(5),
  175 |         level: 'middle',
  176 |         chapterIds: topicA.chapterIds,
  177 |         minutesPerDay: 30,
```