# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/feedback-dialog.spec.ts >> Site feedback >> a signed-in user sends feedback twice and gets two different numbers
- Location: tests/e2e/feedback-dialog.spec.ts:86:3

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
  - link "Перейти до вмісту" [ref=e3] [cursor=pointer]:
    - /url: "#main-content"
  - generic [ref=e4]:
    - complementary "Бічна панель" [ref=e5]:
      - 'link "qa-hub: QA Interview Hub, дашборд" [ref=e6] [cursor=pointer]':
        - /url: /dash
        - generic [ref=e9]: qa-hub
      - navigation "Бічне меню" [ref=e10]:
        - generic [ref=e11]:
          - link "Головна" [ref=e12] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=e14] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=e16] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=e18] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=e20] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=e22] [cursor=pointer]:
            - /url: /stats
        - generic [ref=e24]:
          - paragraph [ref=e25]: Спільнота
          - link "Лідери" [ref=e26] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=e28] [cursor=pointer]:
            - /url: /games
            - generic [ref=e29]: Ігри
            - generic [ref=e30]: нове
          - button "AI скоро" [ref=e32] [cursor=pointer]
      - generic [ref=e34]:
        - link "Проєкти" [ref=e35] [cursor=pointer]:
          - /url: /projects
        - link "Адмінка" [ref=e37] [cursor=pointer]:
          - /url: /admin
        - button "Підтримати автора" [ref=e39] [cursor=pointer]
        - button "Допомога й відгук" [ref=e44] [cursor=pointer]
        - group "Мова" [ref=e47]:
          - button "UA" [pressed] [ref=e48] [cursor=pointer]
          - button "EN" [ref=e49] [cursor=pointer]
        - generic [ref=e50]:
          - 'link "admin: Профіль" [ref=e51] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e52]: A
            - generic [ref=e53]: admin
            - generic [ref=e55]: admin@example.test
          - button "Вийти" [ref=e56] [cursor=pointer]
    - generic [ref=e59]:
      - banner [ref=e61]:
        - 'button "Вигляд: тема й доступність" [ref=e64] [cursor=pointer]'
      - main [ref=e69]:
        - generic [ref=e70]:
          - generic [ref=e71]:
            - generic [ref=e72]:
              - heading "Адмінка" [level=1] [ref=e73]
              - paragraph [ref=e74]: Оновлено 10.12.2026, 20:34:50. Усі дні за UTC.
            - generic [ref=e75]:
              - group "Період" [ref=e76]:
                - button "7 днів" [ref=e77] [cursor=pointer]
                - button "30 днів" [pressed] [ref=e78] [cursor=pointer]
                - button "90 днів" [ref=e79] [cursor=pointer]
              - button "Оновити" [ref=e80] [cursor=pointer]
          - navigation "Розділи адмінки" [ref=e81]:
            - button "Огляд" [ref=e82] [cursor=pointer]
            - button "Курси" [ref=e83] [cursor=pointer]
            - button "Аналітика" [ref=e84] [cursor=pointer]
            - button "Інбокс 15" [ref=e85] [cursor=pointer]:
              - text: Інбокс
              - generic [ref=e86]: "15"
            - button "Контент" [ref=e87] [cursor=pointer]
            - button "Бани" [ref=e88] [cursor=pointer]
          - generic [ref=e90]:
            - generic [ref=e91]:
              - heading "Онлайн зараз" [level=2] [ref=e93]
              - generic [ref=e94]:
                - generic [ref=e95]: "69"
                - generic [ref=e96]: "гостей: 28 · з акаунтом: 41"
              - paragraph [ref=e97]: за останні 5 хв
            - generic [ref=e98]:
              - link "9 відкриті баги найстаріший — сьогодні" [ref=e99] [cursor=pointer]:
                - /url: /admin?tab=inbox&type=bug
                - generic [ref=e100]: "9"
                - generic [ref=e101]:
                  - generic [ref=e102]: відкриті баги
                  - generic [ref=e103]: найстаріший — сьогодні
              - link "6 відгуки без відповіді" [ref=e104] [cursor=pointer]:
                - /url: /admin?tab=inbox&type=feedback
                - generic [ref=e105]: "6"
                - generic [ref=e106]: відгуки без відповіді
              - link "0 нових коментарів за добу" [ref=e108] [cursor=pointer]:
                - /url: /admin?tab=inbox&type=comment
                - generic [ref=e109]: "0"
                - generic [ref=e110]: нових коментарів за добу
            - generic [ref=e112]:
              - generic [ref=e113]:
                - generic [ref=e114]: Користувачі
                - generic [ref=e115]: "2"
                - generic [ref=e116]: +2 за 7 днів
              - generic [ref=e117]:
                - generic [ref=e118]: DAU
                - generic [ref=e119]: "0"
              - generic [ref=e120]:
                - generic [ref=e121]: WAU / MAU
                - generic [ref=e122]:
                  - text: "0"
                  - generic [ref=e123]: / 0
                - generic [ref=e124]: липкість 0%
              - generic [ref=e125]:
                - generic [ref=e126]: Квізів, 30 днів
                - generic [ref=e127]: "0"
                - generic [ref=e128]: 0 за 7 днів
              - generic [ref=e129]:
                - generic [ref=e130]: Середній бал
                - generic [ref=e131]: —
                - generic [ref=e132]: квізи за 30 днів
              - generic [ref=e133]:
                - generic [ref=e134]: Статей прочитано
                - generic [ref=e135]: "0"
                - generic [ref=e136]: "мин. період: 0"
            - generic [ref=e137]:
              - generic [ref=e138]:
                - generic [ref=e139]:
                  - heading "Курси" [level=2] [ref=e140]
                  - link "Детальніше →" [ref=e141] [cursor=pointer]:
                    - /url: /admin?tab=courses
                - table [ref=e143]:
                  - rowgroup [ref=e144]:
                    - row [ref=e145]:
                      - columnheader "Курс" [ref=e146]
                      - columnheader "Почали" [ref=e147]
                      - columnheader "Пройшли" [ref=e148]
                      - columnheader "Конверсія" [ref=e149]
                      - columnheader "Зараз проходять" [ref=e150]
                  - rowgroup [ref=e151]:
                    - row [ref=e152]:
                      - cell "Playwright" [ref=e153]
                      - cell "0" [ref=e154]
                      - cell "0" [ref=e155]
                      - cell "0%" [ref=e156]
                      - cell "0" [ref=e160]
                    - row [ref=e161]:
                      - cell "API Testing" [ref=e162]
                      - cell "0" [ref=e163]
                      - cell "0" [ref=e164]
                      - cell "0%" [ref=e165]
                      - cell "0" [ref=e169]
                    - row [ref=e170]:
                      - cell "QA Fundamentals" [ref=e171]
                      - cell "0" [ref=e172]
                      - cell "0" [ref=e173]
                      - cell "0%" [ref=e174]
                      - cell "0" [ref=e178]
                    - row [ref=e179]:
                      - cell "SQL Basics" [ref=e180]
                      - cell "0" [ref=e181]
                      - cell "0" [ref=e182]
                      - cell "0%" [ref=e183]
                      - cell "0" [ref=e187]
                    - row [ref=e188]:
                      - cell "Penetration Testing" [ref=e189]
                      - cell "0" [ref=e190]
                      - cell "0" [ref=e191]
                      - cell "0%" [ref=e192]
                      - cell "0" [ref=e196]
                - paragraph [ref=e197]: Лише ті, хто почав курс за останні 30 днів; рахуємо їх до сьогодні.
                - generic [ref=e198]:
                  - paragraph [ref=e199]: "Playwright: скільки дійшли до розділу"
                  - generic [ref=e200]:
                    - generic [ref=e201]:
                      - generic [ref=e202]: "0"
                      - generic [ref=e204]: "1"
                    - generic [ref=e205]:
                      - generic [ref=e206]: "0"
                      - generic [ref=e208]: "2"
                    - generic [ref=e209]:
                      - generic [ref=e210]: "0"
                      - generic [ref=e212]: "3"
                    - generic [ref=e213]:
                      - generic [ref=e214]: "0"
                      - generic [ref=e216]: "4"
                    - generic [ref=e217]:
                      - generic [ref=e218]: "0"
                      - generic [ref=e220]: "5"
                    - generic [ref=e221]:
                      - generic [ref=e222]: "0"
                      - generic [ref=e224]: "6"
                    - generic [ref=e225]:
                      - generic [ref=e226]: "0"
                      - generic [ref=e228]: "7"
                    - generic [ref=e229]:
                      - generic [ref=e230]: "0"
                      - generic [ref=e232]: "8"
                    - generic [ref=e233]:
                      - generic [ref=e234]: "0"
                      - generic [ref=e236]: "9"
                    - generic [ref=e237]:
                      - generic [ref=e238]: "0"
                      - generic [ref=e240]: "10"
                    - generic [ref=e241]:
                      - generic [ref=e242]: "0"
                      - generic [ref=e244]: "11"
                    - generic [ref=e245]:
                      - generic [ref=e246]: "0"
                      - generic [ref=e248]: "12"
                    - generic [ref=e249]:
                      - generic [ref=e250]: "0"
                      - generic [ref=e252]: ✓
              - generic [ref=e253]:
                - heading "Воронка активації (реєстрації за 30 днів)" [level=2] [ref=e255]
                - generic [ref=e256]:
                  - generic [ref=e258]:
                    - generic [ref=e259]: Зареєструвались
                    - generic [ref=e260]: 2 · 100%
                  - generic [ref=e263]: ▼ −100%
                  - generic [ref=e265]:
                    - generic [ref=e266]: Перша відповідь
                    - generic [ref=e267]: 0 · 0%
                  - generic [ref=e270]:
                    - generic [ref=e271]: Перший квіз до кінця
                    - generic [ref=e272]: 0 · 0%
                  - generic [ref=e275]:
                    - generic [ref=e276]: Почали курс
                    - generic [ref=e277]: 0 · 0%
                  - generic [ref=e280]:
                    - generic [ref=e281]: Повернулись на 7-й день
                    - generic [ref=e282]: 0 · 0%
            - generic [ref=e284]:
              - figure "11 лист. 10 груд." [ref=e285]:
                - heading "Реєстрації за 30 днів" [level=2] [ref=e287]
                - img "Реєстрації за 30 днів, пік 2" [ref=e288]:
                  - 'generic "11 лист.: 0"'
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
                  - 'generic "10 груд.: 2" [ref=e289]'
                - generic [ref=e290]:
                  - generic [ref=e291]: 11 лист.
                  - generic [ref=e292]: 10 груд.
              - figure "11 лист. 10 груд." [ref=e293]:
                - heading "Активні користувачі за 30 днів" [level=2] [ref=e295]
                - img "Активні користувачі за 30 днів, пік 0" [ref=e296]:
                  - 'generic "11 лист.: 0"'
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
                - generic [ref=e297]:
                  - generic [ref=e298]: 11 лист.
                  - generic [ref=e299]: 10 груд.
            - generic [ref=e300]:
              - generic [ref=e301]:
                - generic [ref=e302]:
                  - heading "Утримання за тижнями" [level=2] [ref=e303]
                  - generic [ref=e304]: D1 · D7
                - table [ref=e306]:
                  - rowgroup [ref=e307]:
                    - row [ref=e308]:
                      - columnheader "Тиждень" [ref=e309]
                      - columnheader "Користувачів" [ref=e310]
                      - columnheader "D1" [ref=e311]
                      - columnheader "D7" [ref=e312]
                  - rowgroup [ref=e313]:
                    - row [ref=e314]:
                      - cell "30 лист." [ref=e315]
                      - cell "0" [ref=e316]
                      - cell "—" [ref=e317]
                      - cell "—" [ref=e318]
                    - row [ref=e319]:
                      - cell "23 лист." [ref=e320]
                      - cell "0" [ref=e321]
                      - cell "—" [ref=e322]
                      - cell "—" [ref=e323]
                    - row [ref=e324]:
                      - cell "16 лист." [ref=e325]
                      - cell "0" [ref=e326]
                      - cell "—" [ref=e327]
                      - cell "—" [ref=e328]
                    - row [ref=e329]:
                      - cell "9 лист." [ref=e330]
                      - cell "0" [ref=e331]
                      - cell "—" [ref=e332]
                      - cell "—" [ref=e333]
                - paragraph [ref=e334]: Решта тижнів — у вкладці «Аналітика»
              - generic [ref=e335]:
                - generic [ref=e336]:
                  - heading "Найважчі питання" [level=2] [ref=e337]
                  - link "Усі →" [ref=e338] [cursor=pointer]:
                    - /url: /admin?tab=content
                - table [ref=e340]:
                  - rowgroup [ref=e341]:
                    - row [ref=e342]:
                      - columnheader "Питання" [ref=e343]
                      - columnheader "Розділ" [ref=e344]
                      - columnheader "Точність" [ref=e345]
                      - columnheader "Відповідей" [ref=e346]
                  - rowgroup [ref=e347]:
                    - row [ref=e348]:
                      - cell "Що таке BrowserContext?" [ref=e349]
                      - cell "Playwright" [ref=e350]
                      - cell "73%" [ref=e351]
                      - cell "22" [ref=e352]
                    - row [ref=e353]:
                      - cell "Як Playwright керує браузером?" [ref=e354]
                      - cell "Playwright" [ref=e355]
                      - cell "94%" [ref=e356]
                      - cell "36" [ref=e357]
            - generic [ref=e358]:
              - generic [ref=e359]:
                - heading "Оцінки питань" [level=2] [ref=e360]
                - link "Усі →" [ref=e361] [cursor=pointer]:
                  - /url: /admin?tab=content
              - generic [ref=e362]:
                - generic [ref=e363]: ▲ 0
                - generic [ref=e364]: ▼ 0
                - generic [ref=e365]: 0 питань оцінено
      - contentinfo [ref=e366]:
        - generic [ref=e367]:
          - generic [ref=e368]:
            - link "qa-hub" [ref=e369] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e372]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e373]:
              - link "Telegram-канал" [ref=e374] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e377] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e378]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e379]:
                - button "UA" [pressed] [ref=e380] [cursor=pointer]
                - button "EN" [ref=e381] [cursor=pointer]
          - navigation "Акаунт" [ref=e382]:
            - paragraph [ref=e383]: Акаунт
            - link "Профіль" [ref=e384] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e385] [cursor=pointer]:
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