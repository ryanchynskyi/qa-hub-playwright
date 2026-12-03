# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/bug-dialog.spec.ts >> Bug report dialog >> Escape and the x close the bug dialog and focus returns to the opener
- Location: tests/e2e/bug-dialog.spec.ts:8:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByTestId('nav-bug')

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
          - paragraph [ref=e12]: Навчання
          - link "Головна" [ref=e13] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=e15] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=e17] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=e19] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=e21] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=e23] [cursor=pointer]:
            - /url: /stats
        - generic [ref=e25]:
          - paragraph [ref=e26]: Спільнота
          - link "Лідери" [ref=e27] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=e29] [cursor=pointer]:
            - /url: /games
            - generic [ref=e30]: Ігри
            - generic [ref=e31]: нове
      - generic [ref=e32]:
        - button "Допомога й відгук" [ref=e33] [cursor=pointer]
        - group "Мова" [ref=e36]:
          - button "UA" [pressed] [ref=e37] [cursor=pointer]
          - button "EN" [ref=e38] [cursor=pointer]
        - generic [ref=e39]:
          - 'link "Гість: Профіль" [ref=e40] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e41]: Г
            - generic [ref=e42]: Гість
          - link "Увійти" [ref=e44] [cursor=pointer]:
            - /url: /login?next=%2Fdash
    - generic [ref=e47]:
      - banner [ref=e49]:
        - generic [ref=e51]:
          - 'button "Вигляд: тема й доступність" [ref=e52] [cursor=pointer]'
          - link "Увійти" [ref=e56] [cursor=pointer]:
            - /url: /login?next=%2Fdash
        - paragraph [ref=e57]:
          - generic [ref=e58]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e59]:
            - link "Увійти" [ref=e60] [cursor=pointer]:
              - /url: /login?next=%2Fdash
            - text: ·
            - link "Створити акаунт" [ref=e61] [cursor=pointer]:
              - /url: /register?next=%2Fdash
      - main [ref=e63]:
        - generic [ref=e64]:
          - generic [ref=e65]:
            - heading "Привіт." [level=1] [ref=e66]
            - paragraph [ref=e67]: Щодня беремо найслабші теми.
          - paragraph [ref=e68]:
            - text: Показуємо всі теми.
            - button "Налаштувати фокус" [ref=e69] [cursor=pointer]
          - generic [ref=e70]:
            - generic [ref=e72]:
              - generic [ref=e73]:
                - heading "Сьогодні · 0 з 3" [level=2] [ref=e74]
                - generic [ref=e75]: +50 XP за всі
                - link "Скільки завдань на день" [ref=e76] [cursor=pointer]:
                  - /url: /profile
              - list [ref=e81]:
                - listitem [ref=e82]:
                  - link "Тест на 80%+ 10+ питань · ~5 хв" [ref=e83] [cursor=pointer]:
                    - /url: /quiz?pick=1
                    - generic [aria-hidden] [ref=e84]: "1"
                    - generic [ref=e85]:
                      - text: Тест на 80%+
                      - generic [ref=e86]: 10+ питань · ~5 хв
                  - link "Почати →" [ref=e87] [cursor=pointer]:
                    - /url: /quiz?pick=1
                  - generic [ref=e88]: 0/1 · +40 XP
                  - generic [ref=e89]: TODO
                - listitem [ref=e90]:
                  - link "Стаття «Utility types» TypeScript" [ref=e91] [cursor=pointer]:
                    - /url: /kb/typescript/ts-util
                    - generic [aria-hidden] [ref=e92]: "2"
                    - generic [ref=e93]:
                      - text: Стаття «Utility types»
                      - generic [ref=e94]: TypeScript
                    - generic [aria-hidden] [ref=e95]: ›
                  - generic [ref=e96]: 0/1 · +20 XP
                  - generic [ref=e97]: TODO
                - listitem [ref=e98]:
                  - 'link "Код: знайди помилку · 3" [ref=e99] [cursor=pointer]':
                    - /url: /quiz/pwfix
                    - generic [aria-hidden] [ref=e100]: "3"
                    - generic [aria-hidden] [ref=e102]: ›
                  - generic [ref=e103]: 0/3 · +35 XP
                  - generic [ref=e104]: TODO
              - generic [ref=e105]: RUN
              - generic [ref=e106]: reset через 19 год 29 хв
            - generic [ref=e107]:
              - region [ref=e108]:
                - generic [ref=e109]:
                  - heading "Готовність" [level=2] [ref=e110]
                  - img "Готовність 0 зі 100" [ref=e111]:
                    - generic [aria-hidden] [ref=e112]: "0"
                  - generic [ref=e113]: / 100 · мета 70
                  - button "чому 0? ›" [ref=e114] [cursor=pointer]
                - img "0 зі 100, мета 70" [ref=e115]
                - region [ref=e117]:
                  - heading "Найслабші теми" [level=2] [ref=e118]
                  - link "Playwright —" [ref=e119] [cursor=pointer]:
                    - /url: /quiz/playwright
                    - generic [ref=e120]: Playwright
                    - generic [ref=e123]: —
                  - link "Cypress —" [ref=e124] [cursor=pointer]:
                    - /url: /quiz/cypress
                    - generic [ref=e125]: Cypress
                    - generic [ref=e128]: —
                  - link "TypeScript —" [ref=e129] [cursor=pointer]:
                    - /url: /quiz/typescript
                    - generic [ref=e130]: TypeScript
                    - generic [ref=e133]: —
              - region [ref=e134]:
                - generic [ref=e135]:
                  - heading "Питання дня" [level=2] [ref=e136]
                  - generic [ref=e137]: "03.12"
                - paragraph [ref=e138]: Чим відрізняються 502 Bad Gateway і 504 Gateway Timeout?
                - group "Варіанти відповіді" [ref=e139]:
                  - button "1 502 означає синтаксичну помилку в запиті клієнта, а 504 — прострочений токен у його авторизації" [ref=e140] [cursor=pointer]:
                    - generic [ref=e141]: "1"
                    - generic [ref=e142]: 502 означає синтаксичну помилку в запиті клієнта, а 504 — прострочений токен у його авторизації
                  - 'button "2 Це синоніми: їх повертають різні версії nginx для одного й того самого збою з’єднання з upstream" [ref=e143] [cursor=pointer]':
                    - generic [ref=e144]: "2"
                    - generic [ref=e145]: "Це синоніми: їх повертають різні версії nginx для одного й того самого збою з’єднання з upstream"
                  - 'button "3 502: проксі отримав некоректну відповідь або не зміг з’єднатися з upstream; 504: upstream не відповів у межах таймауту" [ref=e146] [cursor=pointer]':
                    - generic [ref=e147]: "3"
                    - generic [ref=e148]: "502: проксі отримав некоректну відповідь або не зміг з’єднатися з upstream; 504: upstream не відповів у межах таймауту"
                  - button "4 502 повертає лише CDN, а 504 — лише сам застосунок після внутрішнього таймауту" [ref=e149] [cursor=pointer]:
                    - generic [ref=e150]: "4"
                    - generic [ref=e151]: 502 повертає лише CDN, а 504 — лише сам застосунок після внутрішнього таймауту
                - status [ref=e152]
          - link "Ігри · Знайди баг · Рев'ю PR" [ref=e153] [cursor=pointer]:
            - /url: /games
            - generic [ref=e154]: Ігри
            - generic [ref=e155]: · Знайди баг · Рев'ю PR
            - generic [aria-hidden] [ref=e156]: ›
      - contentinfo [ref=e157]:
        - generic [ref=e158]:
          - generic [ref=e159]:
            - link "qa-hub" [ref=e160] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e163]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e164]:
              - link "Telegram-канал" [ref=e165] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e168] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e169]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e170]:
                - button "UA" [pressed] [ref=e171] [cursor=pointer]
                - button "EN" [ref=e172] [cursor=pointer]
          - navigation "Акаунт" [ref=e173]:
            - paragraph [ref=e174]: Акаунт
            - link "Профіль" [ref=e175] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e176] [cursor=pointer]:
              - /url: /privacy.html
  - status
```

# Test source

```ts
  1   | import { expect, type Locator, type Page } from '@playwright/test';
  2   | import type { Lang } from '../api/schemas';
  3   | import type { Device } from '../fixtures';
  4   | import { readGuest } from '../helpers/guest-storage';
  5   | import { byTestId, numberValue } from '../helpers/locators';
  6   | 
  7   | /** Main links are on every layout (the phone tab bar); the rest live in the "Ще" sheet on phones. */
  8   | const MAIN_LINKS = ['dash', 'quiz', 'courses', 'kb'] as const;
  9   | /** The narrow rail (901–1279px, tablet) folds these into its "Ще" popover (`rail-pop`). */
  10  | const RAIL_MORE: readonly string[] = ['whats-new', 'tutorial', 'bug', 'feedback', 'admin'];
  11  | export type NavTarget =
  12  |   | (typeof MAIN_LINKS)[number]
  13  |   | 'recall'
  14  |   | 'leaderboard'
  15  |   | 'tutorial'
  16  |   | 'profile'
  17  |   | 'bug'
  18  |   | 'feedback';
  19  | 
  20  | /**
  21  |  * The app shell around every page: navigation, level/XP, language switch, account row.
  22  |  *
  23  |  * It hides the layout differences (docs/brief.md §10) so tests read the same on every project:
  24  |  * desktop/tablet have a rail, phones a bottom tab bar plus the More sheet. A test says
  25  |  * `shell.open('leaderboard')`, and the component knows to open the sheet first on a phone (or the
  26  |  * narrow rail's popover on a tablet).
  27  |  */
  28  | export class Shell {
  29  |   readonly sidebar: Locator;
  30  |   readonly tabbar: Locator;
  31  |   readonly breadcrumb: Locator;
  32  |   readonly moreButton: Locator;
  33  |   readonly moreSheet: Locator;
  34  |   readonly accountGuest: Locator;
  35  |   readonly account: Locator;
  36  |   /** The top-bar streak pill: `data-value` = the streak as the client computes it (rest days count). */
  37  |   readonly streak: Locator;
  38  |   readonly topbar: Locator;
  39  |   /** `xp-total`: an account's XP in the top bar; guests have none. */
  40  |   readonly xpTotal: Locator;
  41  | 
  42  |   constructor(
  43  |     readonly page: Page,
  44  |     readonly device: Device,
  45  |   ) {
  46  |     this.sidebar = page.getByTestId('sidebar');
  47  |     this.tabbar = page.getByTestId('tabbar');
  48  |     this.breadcrumb = page.getByTestId('breadcrumb');
  49  |     this.moreButton = page.getByTestId('nav-more');
  50  |     this.moreSheet = page.getByTestId('more-sheet');
  51  |     this.accountGuest = page.getByTestId('account-guest');
  52  |     this.account = page.getByTestId('account');
  53  |     this.streak = page.getByTestId('streak');
  54  |     this.topbar = page.getByTestId('topbar');
  55  |     this.xpTotal = page.getByTestId('xp-total');
  56  |   }
  57  | 
  58  |   get isPhone(): boolean {
  59  |     return this.device === 'phone';
  60  |   }
  61  | 
  62  |   /** `admin` is not a NavTarget: the link exists for admins only, tests check its absence. */
  63  |   link(target: NavTarget | 'logout' | 'admin'): Locator {
  64  |     return this.page.getByTestId(`nav-${target}`);
  65  |   }
  66  | 
  67  |   async open(target: NavTarget): Promise<void> {
  68  |     if (this.isPhone && !(MAIN_LINKS as readonly string[]).includes(target)) {
  69  |       await this.openMoreSheet();
  70  |     }
  71  |     if (this.device === 'tablet' && RAIL_MORE.includes(target)) {
  72  |       await this.page.getByTestId('nav-rail-more').click();
  73  |       await expect(this.page.getByTestId('rail-pop')).toBeVisible();
  74  |     }
> 75  |     await this.link(target).click();
      |                             ^ Error: locator.click: Test timeout of 30000ms exceeded.
  76  |   }
  77  | 
  78  |   /** Active link: `aria-current="page"`. On phones only main links are on screen without the sheet. */
  79  |   async expectActive(target: NavTarget): Promise<void> {
  80  |     await expect(this.link(target)).toHaveAttribute('aria-current', 'page');
  81  |   }
  82  | 
  83  |   async openMoreSheet(): Promise<void> {
  84  |     await this.moreButton.click();
  85  |     await expect(this.moreSheet).toBeVisible();
  86  |   }
  87  | 
  88  |   /**
  89  |    * Total XP: `xp-total` (data-value is readable while its tooltip is hidden) for an account; guests
  90  |    * have no XP in the top bar, so theirs comes from the guest store. Read it inside `expect.poll`
  91  |    * right after a sign-in: until the account renders, the guest branch answers.
  92  |    */
  93  |   async totalXp(): Promise<number> {
  94  |     if ((await this.xpTotal.count()) > 0) return numberValue(this.xpTotal);
  95  |     return (await readGuest(this.page))?.stats?.totalXp ?? 0;
  96  |   }
  97  | 
  98  |   /** Switches the UI language with the UA/EN buttons (in the More sheet on phones). */
  99  |   async switchLanguage(lang: Lang): Promise<void> {
  100 |     if (this.isPhone) await this.openMoreSheet();
  101 |     await byTestId(this.page.getByTestId('lang-switch-topbar'), 'lang-option', lang).click();
  102 |     await this.expectLanguage(lang);
  103 |   }
  104 | 
  105 |   /** The app sets `<html lang>` on every language change. */
  106 |   async expectLanguage(lang: Lang): Promise<void> {
  107 |     await expect(this.page.locator('html')).toHaveAttribute('lang', lang);
  108 |   }
  109 | 
  110 |   /**
  111 |    * Layout rules per viewport (docs/brief.md §10). The branching lives here, not in the test:
  112 |    * a spec states "the layout matches the device" and runs unchanged on every project.
  113 |    */
  114 |   async expectLayout(): Promise<void> {
  115 |     switch (this.device) {
  116 |       case 'desktop':
  117 |         await expect(this.sidebar).toBeVisible();
  118 |         await expect(this.breadcrumb).toBeVisible();
  119 |         await expect(this.tabbar).toHaveCount(0);
  120 |         break;
  121 |       case 'tablet': {
  122 |         // Narrow rail: numbers instead of labels, so its links are named by aria-label.
  123 |         await expect(this.sidebar).toHaveAttribute('data-mode', 'narrow');
  124 |         const box = await this.sidebar.boundingBox();
  125 |         expect(box?.width, 'narrow rail width').toBeLessThanOrEqual(72);
  126 |         await expect(this.link('quiz')).toHaveAttribute('aria-label', /\S/);
  127 |         break;
  128 |       }
  129 |       case 'phone':
  130 |         await expect(this.sidebar).toHaveCount(0);
  131 |         await expect(this.tabbar).toBeVisible();
  132 |         await expect(this.moreButton).toBeVisible();
  133 |         break;
  134 |     }
  135 |   }
  136 | 
  137 |   async expectSignedIn(email: string): Promise<void> {
  138 |     if (this.isPhone) await this.openMoreSheet();
  139 |     await expect(this.account).toContainText(email);
  140 |     if (this.isPhone) await this.page.keyboard.press('Escape');
  141 |   }
  142 | 
  143 |   /**
  144 |    * Signs out and waits for the guest line: logout finishes asynchronously (brief §13). The line
  145 |    * is visually hidden (`sr-only`), so it is attached, never visible.
  146 |    */
  147 |   async logout(): Promise<void> {
  148 |     if (this.isPhone) await this.openMoreSheet();
  149 |     await this.link('logout').click();
  150 |     await expect(this.accountGuest).toBeAttached();
  151 |   }
  152 | }
  153 | 
```