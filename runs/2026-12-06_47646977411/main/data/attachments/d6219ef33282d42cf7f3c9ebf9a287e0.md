# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/shell.spec.ts >> shell navigation >> layout matches the viewport
- Location: tests/e2e/shell.spec.ts:38:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('breadcrumb')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByTestId('breadcrumb') with timeout 5000ms
  - waiting for getByTestId('breadcrumb')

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
  75  |     await this.link(target).click();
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
> 118 |         await expect(this.breadcrumb).toBeVisible();
      |                                       ^ Error: expect(locator).toBeVisible() failed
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