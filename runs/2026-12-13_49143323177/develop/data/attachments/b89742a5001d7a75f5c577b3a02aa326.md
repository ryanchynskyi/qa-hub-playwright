# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/onboarding.spec.ts >> short dashboard and tour >> tour-skip ends the tour and a reload does not start it again
- Location: tests/e2e/onboarding.spec.ts:269:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByTestId('tour-pop')
Expected: "placed"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByTestId('tour-pop') with timeout 5000ms
  - waiting for getByTestId('tour-pop')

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
  - paragraph:
    - text: Прогрес лише в цьому браузері ·
    - link "Створити акаунт":
      - /url: /register?next=%2Fdash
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
  1  | import { expect, type Locator, type Page } from '@playwright/test';
  2  | import { numberValue } from '../helpers/locators';
  3  | 
  4  | /**
  5  |  * Dashboard tour for a new visitor, armed by opening a /quiz, /recall or /kb page. `overlay`
  6  |  * carries the step's first target in `data-key`; the step count depends on the visitor's data,
  7  |  * so it is read from `tour-counter` `data-total`.
  8  |  */
  9  | export class Tour {
  10 |   readonly overlay: Locator;
  11 |   readonly pop: Locator;
  12 |   readonly counter: Locator;
  13 |   readonly next: Locator;
  14 |   readonly skip: Locator;
  15 | 
  16 |   constructor(readonly page: Page) {
  17 |     this.overlay = page.getByTestId('tour');
  18 |     this.pop = page.getByTestId('tour-pop');
  19 |     this.counter = page.getByTestId('tour-counter');
  20 |     this.next = page.getByTestId('tour-next');
  21 |     this.skip = page.getByTestId('tour-skip');
  22 |   }
  23 | 
  24 |   /**
  25 |    * Waits for `tour-pop` `data-state="placed"`. Until then a click can land on the dimmed blocker
  26 |    * or a moving button and be dropped, so click tour buttons only after this. Every step starts as
  27 |    * `measuring` in the render that changes the step, so `placed` always belongs to the current one.
  28 |    */
  29 |   async ready(): Promise<void> {
> 30 |     await expect(this.pop).toHaveAttribute('data-state', 'placed');
     |                            ^ Error: expect(locator).toHaveAttribute(expected) failed
  31 |     await expect(this.next).toBeInViewport();
  32 |   }
  33 | 
  34 |   /** Clicks `tour-next` up to the last step ("Готово"), without clicking it; that step is ready. */
  35 |   async walkToEnd(): Promise<void> {
  36 |     await this.ready();
  37 |     const total = await numberValue(this.counter, 'data-total');
  38 |     for (let step = (await numberValue(this.counter)) + 1; step <= total; step++) {
  39 |       await this.next.click();
  40 |       await expect(this.counter).toHaveAttribute('data-value', String(step));
  41 |       await this.ready();
  42 |     }
  43 |   }
  44 | }
  45 | 
```