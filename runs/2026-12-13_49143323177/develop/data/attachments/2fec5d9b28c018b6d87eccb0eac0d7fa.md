# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/daily.spec.ts >> Daily tasks (UI) >> Account: a started set keeps its size, the hint shows
- Location: tests/e2e/daily.spec.ts:149:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[data-testid="profile-daily-option"][data-key="5"]')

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
        - generic [ref=f1e14]: qa-hub
      - navigation "Бічне меню" [ref=f1e15]:
        - generic [ref=f1e16]:
          - link "Головна" [ref=f1e17] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=f1e19] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=f1e21] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=f1e23] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=f1e25] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=f1e27] [cursor=pointer]:
            - /url: /stats
        - generic [ref=f1e29]:
          - paragraph [ref=f1e30]: Спільнота
          - link "Лідери" [ref=f1e31] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=f1e33] [cursor=pointer]:
            - /url: /games
            - generic [ref=f1e34]: Ігри
            - generic [ref=f1e35]: нове
          - button "AI скоро" [ref=f1e37] [cursor=pointer]
      - generic [ref=f1e39]:
        - button "Підтримати автора" [ref=f1e40] [cursor=pointer]
        - button "Допомога й відгук" [ref=f1e45] [cursor=pointer]
        - group "Мова" [ref=f1e48]:
          - button "UA" [pressed] [ref=f1e49] [cursor=pointer]
          - button "EN" [ref=f1e50] [cursor=pointer]
        - generic [ref=f1e51]:
          - 'link "PW Tester: Профіль" [ref=f1e52] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=f1e53]: PT
            - generic [ref=f1e54]: PW Tester
            - generic [ref=f1e56]: pw-a4cb9d1c@example.test
          - button "Вийти" [ref=f1e57] [cursor=pointer]
    - generic [ref=f1e60]:
      - banner [ref=f1e62]:
        - generic [ref=f1e64]:
          - 'link "LVL 1: Рівень і XP: профіль" [ref=f1e66] [cursor=pointer]':
            - /url: /profile
            - generic [ref=f1e67]: LVL 1
          - 'generic "Найдовша серія: 1 дн." [ref=f1e68]':
            - generic [ref=f1e69]: "Серія:"
            - generic [ref=f1e70]: "1"
            - text: дн.
          - 'button "Вигляд: тема й доступність" [ref=f1e71] [cursor=pointer]'
      - main [ref=f1e76]:
        - generic [ref=f1e77]:
          - generic [ref=f1e78]:
            - generic [ref=f1e79]:
              - img "Аватар" [ref=f1e80]: PT
              - generic [ref=f1e81]:
                - heading "PW Tester" [level=1] [ref=f1e82]
                - paragraph [ref=f1e83]: Ти на шляху до Junior QA
            - generic [ref=f1e84]:
              - strong [ref=f1e85]: Trainee
              - generic [ref=f1e86]: 15 / 100 XP
              - generic [ref=f1e87]: Рівень 1
              - paragraph [ref=f1e88]: ще 85 XP до рівня 2
              - 'progressbar "Рівень і XP: профіль" [ref=f1e89]'
            - generic [ref=f1e91]:
              - generic [ref=f1e92]:
                - generic [ref=f1e93]: "15"
                - generic [ref=f1e94]: XP усього
              - generic [ref=f1e95]:
                - generic [ref=f1e96]: "1"
                - generic [ref=f1e97]: день поспіль зараз
              - generic [ref=f1e98]:
                - generic [ref=f1e99]: "1"
                - generic [ref=f1e100]: найдовша серія
            - generic [ref=f1e101]:
              - heading "Співбесіди" [level=2] [ref=f1e102]
              - link "Усі →" [ref=f1e103] [cursor=pointer]:
                - /url: /profile/interviews
            - paragraph [ref=f1e104]: Минулих співбесід ще немає.
            - generic [ref=f1e105]:
              - generic [ref=f1e106]:
                - paragraph [ref=f1e107]: Наступна
                - paragraph [ref=f1e108]: Дату не задано
                - paragraph [ref=f1e109]: Додай дату, і темп рахуватимемо до неї.
              - link "Додати співбесіду" [ref=f1e110] [cursor=pointer]:
                - /url: /profile/interview
                - text: Додати
                - generic [ref=f1e111]: співбесіду
                - generic [aria-hidden] [ref=f1e112]: →
            - generic [ref=f1e113]:
              - link "Статистика, теми й досягнення →" [ref=f1e114] [cursor=pointer]:
                - /url: /stats
                - generic [ref=f1e115]: Статистика, теми й досягнення
                - text: →
              - text: →
              - button "Мої відгуки →" [ref=f1e116] [cursor=pointer]:
                - generic [ref=f1e117]: Мої відгуки
                - text: →
          - generic [ref=f1e118]:
            - generic [ref=f1e119]:
              - heading "Таблиця лідерів" [level=2] [ref=f1e120]
              - group "Період" [ref=f1e121]:
                - button "Увесь час" [pressed] [ref=f1e122] [cursor=pointer]
                - button "7 днів" [ref=f1e123] [cursor=pointer]
            - list [ref=f1e124]:
              - listitem [ref=f1e125]:
                - generic [ref=f1e126]: "01"
                - generic [ref=f1e127]:
                  - text: PW Tester
                  - generic [ref=f1e128]: · ти
                - generic [ref=f1e129]: рівень 1
                - generic [ref=f1e130]: "15"
            - generic [ref=f1e131]:
              - generic [aria-hidden] [ref=f1e132]:
                - generic [ref=f1e133]: "#"
                - generic [ref=f1e134]: Імʼя
                - generic [ref=f1e135]: Рівень
                - generic [ref=f1e136]: XP
              - list
            - paragraph [ref=f1e137]: "Твоє місце #1 з 1"
            - link "Відкрити таблицю лідерів →" [ref=f1e138] [cursor=pointer]:
              - /url: /leaderboard
          - generic [ref=f1e139]:
            - heading "Активність за 30 днів" [level=2] [ref=f1e140]
            - 'figure "XP за останні 30 днів: 15 · активних днів: 1" [ref=f1e141]':
              - img "XP по днях, усього 15" [ref=f1e144]:
                - generic [ref=f1e145]: "0"
                - generic [ref=f1e146]: "20"
                - generic [ref=f1e147]: "14.11"
                - generic [ref=f1e148]: "29.11"
                - generic [ref=f1e149]: "13.12"
                - generic [ref=f1e208]: "15"
              - group [ref=f1e212]:
                - generic "Показати таблицею" [ref=f1e213]
          - generic [ref=f1e214]:
            - generic [ref=f1e215]:
              - generic [ref=f1e216]:
                - paragraph [ref=f1e217]: Імʼя та часовий пояс
                - paragraph [ref=f1e218]: PW Tester · Europe/Kyiv
              - button "Змінити" [ref=f1e219] [cursor=pointer]
            - generic [ref=f1e220]:
              - generic [ref=f1e221]:
                - paragraph [ref=f1e222]: Показувати мене в таблиці лідерів
                - paragraph [ref=f1e223]: Інші бачать твоє імʼя, рівень і XP.
              - generic [aria-hidden] [ref=f1e224] [cursor=pointer]
            - generic [ref=f1e225]:
              - generic [ref=f1e226]:
                - paragraph [ref=f1e227]: Способи входу
                - paragraph [ref=f1e228]:
                  - generic [ref=f1e229]: "Email і пароль: увімкнено"
                  - text: ·
                  - generic [ref=f1e230]: "Google: не підключено"
                - generic [ref=f1e231]: Акаунт створено 13 грудня 2026 р..
              - button "Змінити пароль" [ref=f1e232] [cursor=pointer]
            - generic [ref=f1e233]:
              - generic [ref=f1e234]:
                - paragraph [ref=f1e235]: Видалити акаунт
                - paragraph [ref=f1e236]: Назавжди. Для підтвердження введи email.
              - button "Видалити" [ref=f1e237] [cursor=pointer]
      - contentinfo [ref=f1e238]:
        - generic [ref=f1e239]:
          - generic [ref=f1e240]:
            - link "qa-hub" [ref=f1e241] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=f1e249]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=f1e250]:
              - link "Telegram-канал" [ref=f1e251] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=f1e254] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=f1e255]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=f1e256]:
                - button "UA" [pressed] [ref=f1e257] [cursor=pointer]
                - button "EN" [ref=f1e258] [cursor=pointer]
          - navigation "Акаунт" [ref=f1e259]:
            - paragraph [ref=f1e260]: Акаунт
            - link "Профіль" [ref=f1e261] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=f1e262] [cursor=pointer]:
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