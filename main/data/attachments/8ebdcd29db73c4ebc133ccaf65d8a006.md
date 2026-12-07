# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/daily.spec.ts >> Daily tasks (UI) >> Account: the choice is saved on the server and survives reload
- Location: tests/e2e/daily.spec.ts:124:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[data-testid="profile-daily-option"][data-key="4"]')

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
            - generic [ref=f1e51]: pw-99077eb3@example.test
          - button "Вийти" [ref=f1e52] [cursor=pointer]
    - generic [ref=f1e55]:
      - banner [ref=f1e57]:
        - 'button "Вигляд: тема й доступність" [ref=f1e60] [cursor=pointer]'
      - main [ref=f1e65]:
        - generic [ref=f1e66]:
          - generic [ref=f1e67]:
            - generic [ref=f1e68]:
              - img "Аватар" [ref=f1e69]: PT
              - generic [ref=f1e70]:
                - heading "PW Tester" [level=1] [ref=f1e71]
                - paragraph [ref=f1e72]: Ти на шляху до Junior QA
            - generic [ref=f1e73]:
              - strong [ref=f1e74]: Trainee
              - generic [ref=f1e75]: 0 / 100 XP
              - generic [ref=f1e76]: Рівень 1
              - paragraph [ref=f1e77]: ще 100 XP до рівня 2
              - 'progressbar "Рівень і XP: профіль" [ref=f1e78]'
            - generic [ref=f1e79]:
              - generic [ref=f1e80]:
                - generic [ref=f1e81]: "0"
                - generic [ref=f1e82]: XP усього
              - generic [ref=f1e83]:
                - generic [ref=f1e84]: "0"
                - generic [ref=f1e85]: днів поспіль зараз
              - generic [ref=f1e86]:
                - generic [ref=f1e87]: "0"
                - generic [ref=f1e88]: найдовша серія
            - generic [ref=f1e89]:
              - heading "Співбесіди" [level=2] [ref=f1e90]
              - link "Усі →" [ref=f1e91] [cursor=pointer]:
                - /url: /profile/interviews
            - paragraph [ref=f1e92]: Минулих співбесід ще немає.
            - generic [ref=f1e93]:
              - generic [ref=f1e94]:
                - paragraph [ref=f1e95]: Наступна
                - paragraph [ref=f1e96]: Дату не задано
                - paragraph [ref=f1e97]: Додай дату, і темп рахуватимемо до неї.
              - link "Додати співбесіду" [ref=f1e98] [cursor=pointer]:
                - /url: /profile/interview
                - text: Додати
                - generic [ref=f1e99]: співбесіду
                - generic [aria-hidden] [ref=f1e100]: →
            - generic [ref=f1e101]:
              - link "Статистика, теми й досягнення →" [ref=f1e102] [cursor=pointer]:
                - /url: /stats
                - generic [ref=f1e103]: Статистика, теми й досягнення
                - text: →
              - text: →
              - button "Мої відгуки →" [ref=f1e104] [cursor=pointer]:
                - generic [ref=f1e105]: Мої відгуки
                - text: →
          - generic [ref=f1e106]:
            - generic [ref=f1e107]:
              - heading "Таблиця лідерів" [level=2] [ref=f1e108]
              - group "Період" [ref=f1e109]:
                - button "Увесь час" [pressed] [ref=f1e110] [cursor=pointer]
                - button "7 днів" [ref=f1e111] [cursor=pointer]
            - paragraph [ref=f1e112]: "Поки нікого немає: набери XP першим."
            - link "Відкрити таблицю лідерів →" [ref=f1e113] [cursor=pointer]:
              - /url: /leaderboard
          - generic [ref=f1e114]:
            - heading "Активність за 30 днів" [level=2] [ref=f1e115]
            - 'figure "XP за останні 30 днів: 0 · активних днів: 0" [ref=f1e116]':
              - img "XP по днях, усього 0" [ref=f1e119]:
                - generic [ref=f1e120]: "0"
                - generic [ref=f1e121]: "10"
                - generic [ref=f1e122]: "08.11"
                - generic [ref=f1e123]: "23.11"
                - generic [ref=f1e124]: "07.12"
              - group [ref=f1e185]:
                - generic "Показати таблицею" [ref=f1e186]
          - generic [ref=f1e187]:
            - generic [ref=f1e188]:
              - generic [ref=f1e189]:
                - paragraph [ref=f1e190]: Імʼя та часовий пояс
                - paragraph [ref=f1e191]: PW Tester · Europe/Kyiv
              - button "Змінити" [ref=f1e192] [cursor=pointer]
            - generic [ref=f1e193]:
              - generic [ref=f1e194]:
                - paragraph [ref=f1e195]: Показувати мене в таблиці лідерів
                - paragraph [ref=f1e196]: Інші бачать твоє імʼя, рівень і XP.
              - generic [aria-hidden] [ref=f1e197] [cursor=pointer]
            - generic [ref=f1e198]:
              - generic [ref=f1e199]:
                - paragraph [ref=f1e200]: Способи входу
                - paragraph [ref=f1e201]:
                  - generic [ref=f1e202]: "Email і пароль: увімкнено"
                  - text: ·
                  - generic [ref=f1e203]: "Google: не підключено"
                - generic [ref=f1e204]: Акаунт створено 7 грудня 2026 р..
              - button "Змінити пароль" [ref=f1e205] [cursor=pointer]
            - generic [ref=f1e206]:
              - generic [ref=f1e207]:
                - paragraph [ref=f1e208]: Видалити акаунт
                - paragraph [ref=f1e209]: Назавжди. Для підтвердження введи email.
              - button "Видалити" [ref=f1e210] [cursor=pointer]
      - contentinfo [ref=f1e211]:
        - generic [ref=f1e212]:
          - generic [ref=f1e213]:
            - link "qa-hub" [ref=f1e214] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=f1e217]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=f1e218]:
              - link "Telegram-канал" [ref=f1e219] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=f1e222] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=f1e223]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=f1e224]:
                - button "UA" [pressed] [ref=f1e225] [cursor=pointer]
                - button "EN" [ref=f1e226] [cursor=pointer]
          - navigation "Акаунт" [ref=f1e227]:
            - paragraph [ref=f1e228]: Акаунт
            - link "Профіль" [ref=f1e229] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=f1e230] [cursor=pointer]:
              - /url: /privacy.html
  - status
```

# Test source

```ts
  1   | import { expect, type Locator, type Page } from '@playwright/test';
  2   | import { byTestId } from '../helpers/locators';
  3   | 
  4   | export type SignInMethod = 'password' | 'google';
  5   | 
  6   | /** `/profile`: stats card, account settings (password, sign-in methods) and account deletion. */
  7   | export class ProfilePage {
  8   |   readonly card: Locator;
  9   |   readonly register: Locator;
  10  |   readonly currentPassword: Locator;
  11  |   readonly newPassword: Locator;
  12  |   readonly savePassword: Locator;
  13  |   readonly passwordMessage: Locator;
  14  |   readonly deleteConfirm: Locator;
  15  |   readonly deleteButton: Locator;
  16  |   readonly dailyCount: Locator;
  17  |   readonly dailyPending: Locator;
  18  |   readonly dailyError: Locator;
  19  |   readonly feedback: Locator;
  20  |   readonly feedbackItems: Locator;
  21  |   readonly feedbackEmpty: Locator;
  22  | 
  23  |   constructor(readonly page: Page) {
  24  |     this.card = page.getByTestId('profile');
  25  |     this.register = page.getByTestId('profile-register');
  26  |     this.currentPassword = page.getByTestId('profile-password-current');
  27  |     this.newPassword = page.getByTestId('profile-password-new');
  28  |     this.savePassword = page.getByTestId('profile-password-save');
  29  |     this.passwordMessage = page.getByTestId('profile-password-message');
  30  |     this.deleteConfirm = page.getByTestId('profile-delete-confirm');
  31  |     this.deleteButton = page.getByTestId('profile-delete');
  32  |     this.dailyCount = page.getByTestId('profile-daily-count');
  33  |     this.dailyPending = page.getByTestId('profile-daily-pending');
  34  |     this.dailyError = page.getByTestId('profile-daily-error');
  35  |     this.feedback = page.getByTestId('profile-feedback');
  36  |     this.feedbackItems = page.getByTestId('profile-feedback-item');
  37  |     this.feedbackEmpty = page.getByTestId('profile-feedback-empty');
  38  |   }
  39  | 
  40  |   /** "Мої відгуки": `data-key` = number, `data-value` = rating, `data-state` = `replied|waiting`. */
  41  |   feedbackItem(number: number): Locator {
  42  |     return byTestId(this.page, 'profile-feedback-item', number);
  43  |   }
  44  | 
  45  |   /** The reply block; it also holds a label and a date, so assert the text with toContainText. */
  46  |   feedbackReply(number: number): Locator {
  47  |     return this.feedbackItem(number).getByTestId('profile-feedback-reply');
  48  |   }
  49  | 
  50  |   feedbackWaiting(number: number): Locator {
  51  |     return this.feedbackItem(number).getByTestId('profile-feedback-waiting');
  52  |   }
  53  | 
  54  |   /** `data-state` on the method row is `on|off`. */
  55  |   method(key: SignInMethod): Locator {
  56  |     return byTestId(this.page, 'profile-method', key);
  57  |   }
  58  | 
  59  |   dailyOption(count: number): Locator {
  60  |     return byTestId(this.page, 'profile-daily-option', count);
  61  |   }
  62  | 
  63  |   /** Saved on click (guests: localStorage; signed in: PUT /me/daily-count). */
  64  |   async setDailyCount(count: number): Promise<void> {
> 65  |     await this.dailyOption(count).click();
      |                                   ^ Error: locator.click: Test timeout of 30000ms exceeded.
  66  |     await expect(this.dailyCount).toHaveAttribute('data-value', String(count));
  67  |   }
  68  | 
  69  |   async goto(): Promise<void> {
  70  |     await this.page.goto('profile');
  71  |     await expect(this.card).toBeVisible();
  72  |   }
  73  | 
  74  |   /** The password form lives in a dialog that exists only while open (test-ids.md, Profile). */
  75  |   async openPasswordDialog(): Promise<void> {
  76  |     await this.page.getByTestId('profile-password-open').click();
  77  |     await expect(this.page.getByTestId('profile-password-dialog')).toBeVisible();
  78  |   }
  79  | 
  80  |   async openDeleteDialog(): Promise<void> {
  81  |     await this.page.getByTestId('profile-delete-open').click();
  82  |     await expect(this.page.getByTestId('profile-delete-dialog')).toBeVisible();
  83  |   }
  84  | 
  85  |   /** «Мої відгуки» is collapsed until the row is clicked. */
  86  |   async openFeedback(): Promise<void> {
  87  |     const toggle = this.page.getByTestId('profile-feedback-toggle');
  88  |     if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
  89  |     await expect(this.feedback).toBeVisible();
  90  |   }
  91  | 
  92  |   async changePassword(next: string, current: string): Promise<void> {
  93  |     await this.openPasswordDialog();
  94  |     await this.currentPassword.fill(current);
  95  |     await this.newPassword.fill(next);
  96  |     await this.savePassword.click();
  97  |   }
  98  | 
  99  |   async deleteAccount(email: string): Promise<void> {
  100 |     await this.openDeleteDialog();
  101 |     await this.deleteConfirm.fill(email);
  102 |     await this.deleteButton.click();
  103 |   }
  104 | }
  105 | 
```