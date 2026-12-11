# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/feedback-dialog.spec.ts >> Site feedback >> thanks carries the number and the admin item shows the same number
- Location: tests/e2e/feedback-dialog.spec.ts:60:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByTestId('nav-feedback')

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - link "Перейти до вмісту" [ref=e3]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary "Бічна панель" [ref=e5]:
      - 'link "qa-hub: QA Interview Hub, дашборд" [ref=e6]':
        - /url: /dash
        - generic [ref=e14]: qa-hub
      - navigation "Бічне меню" [ref=e15]:
        - generic [ref=e16]:
          - link "Головна" [ref=e17]:
            - /url: /dash
          - link "Тести" [ref=e19]:
            - /url: /quiz
          - link "Картки" [ref=e21]:
            - /url: /recall
          - link "База знань" [ref=e23]:
            - /url: /kb
          - link "Курси" [ref=e25]:
            - /url: /course
          - link "Статистика" [ref=e27]:
            - /url: /stats
        - generic [ref=e29]:
          - paragraph [ref=e30]: Спільнота
          - link "Лідери" [ref=e31]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=e33]:
            - /url: /games
            - generic [ref=e34]: Ігри
            - generic [ref=e35]: нове
          - button "AI скоро" [ref=e37] [cursor=pointer]
      - generic [ref=e39]:
        - link "Проєкти" [ref=e40]:
          - /url: /projects
        - link "Адмінка" [ref=e42]:
          - /url: /admin
        - button "Підтримати автора" [ref=e44] [cursor=pointer]
        - button "Допомога й відгук" [ref=e49] [cursor=pointer]
        - group "Мова" [ref=e52]:
          - button "UA" [pressed] [ref=e53] [cursor=pointer]
          - button "EN" [ref=e54] [cursor=pointer]
        - generic [ref=e55]:
          - 'link "admin: Профіль" [ref=e56]':
            - /url: /profile
            - generic [aria-hidden] [ref=e57]: A
            - generic [ref=e58]: admin
            - generic [ref=e60]: admin@example.test
          - button "Вийти" [ref=e61] [cursor=pointer]
    - generic [ref=e64]:
      - banner [ref=e66]:
        - 'button "Вигляд: тема й доступність" [ref=e69] [cursor=pointer]'
      - main [ref=e74]:
        - generic [ref=e75]:
          - generic [ref=e76]:
            - generic [ref=e77]:
              - heading "Адмінка" [level=1] [ref=e78]
              - paragraph [ref=e79]: Оновлено 11.12.2026, 21:55:02. Усі дні за UTC.
            - generic [ref=e80]:
              - group "Період" [ref=e81]:
                - button "7 днів" [ref=e82] [cursor=pointer]
                - button "30 днів" [pressed] [ref=e83] [cursor=pointer]
                - button "90 днів" [ref=e84] [cursor=pointer]
              - button "Оновити" [ref=e85] [cursor=pointer]
          - navigation "Розділи адмінки" [ref=e86]:
            - button "Огляд" [ref=e87] [cursor=pointer]
            - button "Курси" [ref=e88] [cursor=pointer]
            - button "Аналітика" [ref=e89] [cursor=pointer]
            - button "Інбокс 15" [ref=e90] [cursor=pointer]:
              - text: Інбокс
              - generic [ref=e91]: "15"
            - button "Контент" [ref=e92] [cursor=pointer]
            - button "Бани" [ref=e93] [cursor=pointer]
          - generic [ref=e95]:
            - generic [ref=e96]:
              - heading "Онлайн зараз" [level=2] [ref=e98]
              - generic [ref=e99]:
                - generic [ref=e100]: "66"
                - generic [ref=e101]: "гостей: 26 · з акаунтом: 40"
              - paragraph [ref=e102]: за останні 5 хв
            - generic [ref=e103]:
              - link "9 відкриті баги найстаріший — сьогодні" [ref=e104]:
                - /url: /admin?tab=inbox&type=bug
                - generic [ref=e105]: "9"
                - generic [ref=e106]:
                  - generic [ref=e107]: відкриті баги
                  - generic [ref=e108]: найстаріший — сьогодні
              - link "6 відгуки без відповіді" [ref=e109]:
                - /url: /admin?tab=inbox&type=feedback
                - generic [ref=e110]: "6"
                - generic [ref=e111]: відгуки без відповіді
              - link "0 нових коментарів за добу" [ref=e113]:
                - /url: /admin?tab=inbox&type=comment
                - generic [ref=e114]: "0"
                - generic [ref=e115]: нових коментарів за добу
            - generic [ref=e117]:
              - generic [ref=e118]:
                - generic [ref=e119]: Користувачі
                - generic [ref=e120]: "1"
                - generic [ref=e121]: +1 за 7 днів
              - generic [ref=e122]:
                - generic [ref=e123]: DAU
                - generic [ref=e124]: "0"
              - generic [ref=e125]:
                - generic [ref=e126]: WAU / MAU
                - generic [ref=e127]:
                  - text: "0"
                  - generic [ref=e128]: / 0
                - generic [ref=e129]: липкість 0%
              - generic [ref=e130]:
                - generic [ref=e131]: Квізів, 30 днів
                - generic [ref=e132]: "0"
                - generic [ref=e133]: 0 за 7 днів
              - generic [ref=e134]:
                - generic [ref=e135]: Середній бал
                - generic [ref=e136]: —
                - generic [ref=e137]: квізи за 30 днів
              - generic [ref=e138]:
                - generic [ref=e139]: Статей прочитано
                - generic [ref=e140]: "0"
                - generic [ref=e141]: "мин. період: 0"
            - generic [ref=e142]:
              - generic [ref=e143]:
                - generic [ref=e144]:
                  - heading "Курси" [level=2] [ref=e145]
                  - link "Детальніше →" [ref=e146]:
                    - /url: /admin?tab=courses
                - table [ref=e148]:
                  - rowgroup [ref=e149]:
                    - row [ref=e150]:
                      - columnheader "Курс" [ref=e151]
                      - columnheader "Почали" [ref=e152]
                      - columnheader "Пройшли" [ref=e153]
                      - columnheader "Конверсія" [ref=e154]
                      - columnheader "Зараз проходять" [ref=e155]
                  - rowgroup [ref=e156]:
                    - row [ref=e157]:
                      - cell "Playwright" [ref=e158]
                      - cell "0" [ref=e159]
                      - cell "0" [ref=e160]
                      - cell "0%" [ref=e161]
                      - cell "0" [ref=e165]
                    - row [ref=e166]:
                      - cell "API Testing" [ref=e167]
                      - cell "0" [ref=e168]
                      - cell "0" [ref=e169]
                      - cell "0%" [ref=e170]
                      - cell "0" [ref=e174]
                    - row [ref=e175]:
                      - cell "QA Fundamentals" [ref=e176]
                      - cell "0" [ref=e177]
                      - cell "0" [ref=e178]
                      - cell "0%" [ref=e179]
                      - cell "0" [ref=e183]
                    - row [ref=e184]:
                      - cell "SQL Basics" [ref=e185]
                      - cell "0" [ref=e186]
                      - cell "0" [ref=e187]
                      - cell "0%" [ref=e188]
                      - cell "0" [ref=e192]
                    - row [ref=e193]:
                      - cell "Penetration Testing" [ref=e194]
                      - cell "0" [ref=e195]
                      - cell "0" [ref=e196]
                      - cell "0%" [ref=e197]
                      - cell "0" [ref=e201]
                - paragraph [ref=e202]: Лише ті, хто почав курс за останні 30 днів; рахуємо їх до сьогодні.
                - generic [ref=e203]:
                  - paragraph [ref=e204]: "Playwright: скільки дійшли до розділу"
                  - generic [ref=e205]:
                    - generic [ref=e206]:
                      - generic [ref=e207]: "0"
                      - generic [ref=e209]: "1"
                    - generic [ref=e210]:
                      - generic [ref=e211]: "0"
                      - generic [ref=e213]: "2"
                    - generic [ref=e214]:
                      - generic [ref=e215]: "0"
                      - generic [ref=e217]: "3"
                    - generic [ref=e218]:
                      - generic [ref=e219]: "0"
                      - generic [ref=e221]: "4"
                    - generic [ref=e222]:
                      - generic [ref=e223]: "0"
                      - generic [ref=e225]: "5"
                    - generic [ref=e226]:
                      - generic [ref=e227]: "0"
                      - generic [ref=e229]: "6"
                    - generic [ref=e230]:
                      - generic [ref=e231]: "0"
                      - generic [ref=e233]: "7"
                    - generic [ref=e234]:
                      - generic [ref=e235]: "0"
                      - generic [ref=e237]: "8"
                    - generic [ref=e238]:
                      - generic [ref=e239]: "0"
                      - generic [ref=e241]: "9"
                    - generic [ref=e242]:
                      - generic [ref=e243]: "0"
                      - generic [ref=e245]: "10"
                    - generic [ref=e246]:
                      - generic [ref=e247]: "0"
                      - generic [ref=e249]: "11"
                    - generic [ref=e250]:
                      - generic [ref=e251]: "0"
                      - generic [ref=e253]: "12"
                    - generic [ref=e254]:
                      - generic [ref=e255]: "0"
                      - generic [ref=e257]: ✓
              - generic [ref=e258]:
                - heading "Воронка активації (реєстрації за 30 днів)" [level=2] [ref=e260]
                - generic [ref=e261]:
                  - generic [ref=e263]:
                    - generic [ref=e264]: Зареєструвались
                    - generic [ref=e265]: 1 · 100%
                  - generic [ref=e268]: ▼ −100%
                  - generic [ref=e270]:
                    - generic [ref=e271]: Перша відповідь
                    - generic [ref=e272]: 0 · 0%
                  - generic [ref=e275]:
                    - generic [ref=e276]: Перший квіз до кінця
                    - generic [ref=e277]: 0 · 0%
                  - generic [ref=e280]:
                    - generic [ref=e281]: Почали курс
                    - generic [ref=e282]: 0 · 0%
                  - generic [ref=e285]:
                    - generic [ref=e286]: Повернулись на 7-й день
                    - generic [ref=e287]: 0 · 0%
            - generic [ref=e289]:
              - figure "12 лист. 11 груд." [ref=e290]:
                - heading "Реєстрації за 30 днів" [level=2] [ref=e292]
                - img "Реєстрації за 30 днів, пік 1" [ref=e293]:
                  - 'generic "12 лист.: 0"'
                  - 'generic "13 лист.: 0"'
                  - 'generic "14 лист.: 0"'
                  - 'generic "15 лист.: 0"'
                  - 'generic "16 лист.: 0"'
                  - 'generic "17 лист.: 0"'
                  - 'generic "18 лист.: 0"'
                  - 'generic "19 лист.: 0"'
                  - 'generic "20 лист.: 0"'
                  - 'generic "21 лист.: 0"'
                  - 'generic "22 лист.: 0"'
                  - 'generic "23 лист.: 0"'
                  - 'generic "24 лист.: 0"'
                  - 'generic "25 лист.: 0"'
                  - 'generic "26 лист.: 0"'
                  - 'generic "27 лист.: 0"'
                  - 'generic "28 лист.: 0"'
                  - 'generic "29 лист.: 0"'
                  - 'generic "30 лист.: 0"'
                  - 'generic "1 груд.: 0"'
                  - 'generic "2 груд.: 0"'
                  - 'generic "3 груд.: 0"'
                  - 'generic "4 груд.: 0"'
                  - 'generic "5 груд.: 0"'
                  - 'generic "6 груд.: 0"'
                  - 'generic "7 груд.: 0"'
                  - 'generic "8 груд.: 0"'
                  - 'generic "9 груд.: 0"'
                  - 'generic "10 груд.: 0"'
                  - 'generic "11 груд.: 1" [ref=e294]'
                - generic [ref=e295]:
                  - generic [ref=e296]: 12 лист.
                  - generic [ref=e297]: 11 груд.
              - figure "12 лист. 11 груд." [ref=e298]:
                - heading "Активні користувачі за 30 днів" [level=2] [ref=e300]
                - img "Активні користувачі за 30 днів, пік 0" [ref=e301]:
                  - 'generic "12 лист.: 0"'
                  - 'generic "13 лист.: 0"'
                  - 'generic "14 лист.: 0"'
                  - 'generic "15 лист.: 0"'
                  - 'generic "16 лист.: 0"'
                  - 'generic "17 лист.: 0"'
                  - 'generic "18 лист.: 0"'
                  - 'generic "19 лист.: 0"'
                  - 'generic "20 лист.: 0"'
                  - 'generic "21 лист.: 0"'
                  - 'generic "22 лист.: 0"'
                  - 'generic "23 лист.: 0"'
                  - 'generic "24 лист.: 0"'
                  - 'generic "25 лист.: 0"'
                  - 'generic "26 лист.: 0"'
                  - 'generic "27 лист.: 0"'
                  - 'generic "28 лист.: 0"'
                  - 'generic "29 лист.: 0"'
                  - 'generic "30 лист.: 0"'
                  - 'generic "1 груд.: 0"'
                  - 'generic "2 груд.: 0"'
                  - 'generic "3 груд.: 0"'
                  - 'generic "4 груд.: 0"'
                  - 'generic "5 груд.: 0"'
                  - 'generic "6 груд.: 0"'
                  - 'generic "7 груд.: 0"'
                  - 'generic "8 груд.: 0"'
                  - 'generic "9 груд.: 0"'
                  - 'generic "10 груд.: 0"'
                  - 'generic "11 груд.: 0"'
                - generic [ref=e302]:
                  - generic [ref=e303]: 12 лист.
                  - generic [ref=e304]: 11 груд.
            - generic [ref=e305]:
              - generic [ref=e306]:
                - generic [ref=e307]:
                  - heading "Утримання за тижнями" [level=2] [ref=e308]
                  - generic [ref=e309]: D1 · D7
                - table [ref=e311]:
                  - rowgroup [ref=e312]:
                    - row [ref=e313]:
                      - columnheader "Тиждень" [ref=e314]
                      - columnheader "Користувачів" [ref=e315]
                      - columnheader "D1" [ref=e316]
                      - columnheader "D7" [ref=e317]
                  - rowgroup [ref=e318]:
                    - row [ref=e319]:
                      - cell "30 лист." [ref=e320]
                      - cell "0" [ref=e321]
                      - cell "—" [ref=e322]
                      - cell "—" [ref=e323]
                    - row [ref=e324]:
                      - cell "23 лист." [ref=e325]
                      - cell "0" [ref=e326]
                      - cell "—" [ref=e327]
                      - cell "—" [ref=e328]
                    - row [ref=e329]:
                      - cell "16 лист." [ref=e330]
                      - cell "0" [ref=e331]
                      - cell "—" [ref=e332]
                      - cell "—" [ref=e333]
                    - row [ref=e334]:
                      - cell "9 лист." [ref=e335]
                      - cell "0" [ref=e336]
                      - cell "—" [ref=e337]
                      - cell "—" [ref=e338]
                - paragraph [ref=e339]: Решта тижнів — у вкладці «Аналітика»
              - generic [ref=e340]:
                - generic [ref=e341]:
                  - heading "Найважчі питання" [level=2] [ref=e342]
                  - link "Усі →" [ref=e343]:
                    - /url: /admin?tab=content
                - table [ref=e345]:
                  - rowgroup [ref=e346]:
                    - row [ref=e347]:
                      - columnheader "Питання" [ref=e348]
                      - columnheader "Розділ" [ref=e349]
                      - columnheader "Точність" [ref=e350]
                      - columnheader "Відповідей" [ref=e351]
                  - rowgroup [ref=e352]:
                    - row [ref=e353]:
                      - cell "Що таке BrowserContext?" [ref=e354]
                      - cell "Playwright" [ref=e355]
                      - cell "73%" [ref=e356]
                      - cell "22" [ref=e357]
                    - row [ref=e358]:
                      - cell "Як Playwright керує браузером?" [ref=e359]
                      - cell "Playwright" [ref=e360]
                      - cell "95%" [ref=e361]
                      - cell "38" [ref=e362]
            - generic [ref=e363]:
              - generic [ref=e364]:
                - heading "Оцінки питань" [level=2] [ref=e365]
                - link "Усі →" [ref=e366]:
                  - /url: /admin?tab=content
              - generic [ref=e367]:
                - generic [ref=e368]: ▲ 0
                - generic [ref=e369]: ▼ 0
                - generic [ref=e370]: 0 питань оцінено
      - contentinfo [ref=e371]:
        - generic [ref=e372]:
          - generic [ref=e373]:
            - link "qa-hub" [ref=e374]:
              - /url: /dash
            - paragraph [ref=e382]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e383]:
              - link "Telegram-канал" [ref=e384]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e387]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e388]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e389]:
                - button "UA" [pressed] [ref=e390] [cursor=pointer]
                - button "EN" [ref=e391] [cursor=pointer]
          - navigation "Акаунт" [ref=e392]:
            - paragraph [ref=e393]: Акаунт
            - link "Профіль" [ref=e394]:
              - /url: /profile
            - link "Конфіденційність" [ref=e395]:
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