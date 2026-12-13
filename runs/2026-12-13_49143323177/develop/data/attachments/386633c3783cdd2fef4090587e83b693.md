# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/bug-dialog.spec.ts >> Bug report dialog >> a 4th image through the file input is refused with image_limit and the three stay
- Location: tests/e2e/bug-dialog.spec.ts:142:3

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
        - generic [ref=e14]: qa-hub
      - navigation "Бічне меню" [ref=e15]:
        - generic [ref=e16]:
          - link "Головна" [ref=e17] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=e19] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=e21] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=e23] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=e25] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=e27] [cursor=pointer]:
            - /url: /stats
        - generic [ref=e29]:
          - paragraph [ref=e30]: Спільнота
          - link "Лідери" [ref=e31] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=e33] [cursor=pointer]:
            - /url: /games
            - generic [ref=e34]: Ігри
            - generic [ref=e35]: нове
      - generic [ref=e36]:
        - button "Підтримати автора" [ref=e37] [cursor=pointer]
        - button "Допомога й відгук" [ref=e42] [cursor=pointer]
        - group "Мова" [ref=e45]:
          - button "UA" [pressed] [ref=e46] [cursor=pointer]
          - button "EN" [ref=e47] [cursor=pointer]
        - generic [ref=e48]:
          - 'link "Гість: Профіль" [ref=e49] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e50]: Г
            - generic [ref=e51]: Гість
          - link "Увійти" [ref=e53] [cursor=pointer]:
            - /url: /login?next=%2Fdash
    - generic [ref=e56]:
      - banner [ref=e58]:
        - generic [ref=e60]:
          - 'button "Вигляд: тема й доступність" [ref=e61] [cursor=pointer]'
          - link "Увійти" [ref=e65] [cursor=pointer]:
            - /url: /login?next=%2Fdash
        - paragraph [ref=e66]:
          - generic [ref=e67]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e68]:
            - link "Увійти" [ref=e69] [cursor=pointer]:
              - /url: /login?next=%2Fdash
            - text: ·
            - link "Створити акаунт" [ref=e70] [cursor=pointer]:
              - /url: /register?next=%2Fdash
      - main [ref=e72]:
        - generic [ref=e73]:
          - generic [ref=e74]:
            - heading "Почнімо" [level=1] [ref=e75]
            - generic [ref=e76]: Зроблено 0 з 3
          - generic [ref=e77]:
            - region [ref=e78]:
              - paragraph [ref=e79]: Три кроки до плану підготовки
              - list [ref=e80]:
                - listitem [ref=e81]:
                  - link "Пройди перший тест ~5 хв · покаже слабкі теми" [ref=e82] [cursor=pointer]:
                    - /url: /quiz?pick=1
                    - generic [aria-hidden] [ref=e83]: "1"
                    - generic [ref=e84]:
                      - generic [ref=e85]: Пройди перший тест
                      - generic [ref=e86]: ~5 хв · покаже слабкі теми
                    - generic [aria-hidden] [ref=e87]: ›
                - listitem [ref=e88]:
                  - 'link "Обери теми співбесіди 3–5 тем: SQL, API, Playwright…" [ref=e89] [cursor=pointer]':
                    - /url: /dash?focus=edit
                    - generic [aria-hidden] [ref=e90]: "2"
                    - generic [ref=e91]:
                      - generic [ref=e92]: Обери теми співбесіди
                      - generic [ref=e93]: "3–5 тем: SQL, API, Playwright…"
                    - generic [aria-hidden] [ref=e94]: ›
                - listitem [ref=e95]:
                  - link "Додай дату співбесіди Складемо план по днях" [ref=e96] [cursor=pointer]:
                    - /url: /profile/interview
                    - generic [aria-hidden] [ref=e97]: "3"
                    - generic [ref=e98]:
                      - generic [ref=e99]: Додай дату співбесіди
                      - generic [ref=e100]: Складемо план по днях
                    - generic [aria-hidden] [ref=e101]: ›
            - region [ref=e102]:
              - paragraph [ref=e103]:
                - generic [ref=e104]: Наступний крок
                - generic [ref=e105]: ~5 хв
              - paragraph [ref=e106]: Перший тест
              - paragraph [ref=e107]: Обери тему і відповідай
              - link "ПОЧАТИ" [ref=e108] [cursor=pointer]:
                - /url: /quiz?pick=1
                - text: ПОЧАТИ
                - generic [aria-hidden] [ref=e109]: →
            - generic [ref=e110]:
              - paragraph [ref=e111]: ТВІЙ ТИЖДЕНЬ
              - paragraph [ref=e120]: Готовність, точність і слабкі теми з’являться тут після першого тесту.
          - paragraph [ref=e121]:
            - text: Показуємо всі теми.
            - button "Налаштувати фокус" [ref=e122] [cursor=pointer]
          - paragraph [ref=e123]:
            - generic [ref=e124]: Прогрес лише в цьому браузері ·
            - link "Створити акаунт" [ref=e125] [cursor=pointer]:
              - /url: /register?next=%2Fdash
      - contentinfo [ref=e126]:
        - generic [ref=e127]:
          - generic [ref=e128]:
            - link "qa-hub" [ref=e129] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e137]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e138]:
              - link "Telegram-канал" [ref=e139] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e142] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e143]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e144]:
                - button "UA" [pressed] [ref=e145] [cursor=pointer]
                - button "EN" [ref=e146] [cursor=pointer]
          - navigation "Акаунт" [ref=e147]:
            - paragraph [ref=e148]: Акаунт
            - link "Профіль" [ref=e149] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e150] [cursor=pointer]:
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