# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/shell.spec.ts >> shell navigation >> layout matches the viewport
- Location: tests/e2e/shell.spec.ts:38:3

# Error details

```
Error: narrow rail width

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 72
Received:    96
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
      - navigation "Бічне меню" [ref=e9]:
        - generic [ref=e10]:
          - link "Головна" [ref=e11] [cursor=pointer]:
            - /url: /dash
          - link "Тести" [ref=e13] [cursor=pointer]:
            - /url: /quiz
          - link "Картки" [ref=e15] [cursor=pointer]:
            - /url: /recall
          - link "База знань" [ref=e17] [cursor=pointer]:
            - /url: /kb
          - link "Курси" [ref=e19] [cursor=pointer]:
            - /url: /course
          - link "Статистика" [ref=e21] [cursor=pointer]:
            - /url: /stats
        - generic [ref=e23]:
          - link "Лідери" [ref=e24] [cursor=pointer]:
            - /url: /leaderboard
          - link "Ігри нове" [ref=e26] [cursor=pointer]:
            - /url: /games
            - generic [ref=e27]: Ігри
      - generic [ref=e28]:
        - button "Підтримати автора" [ref=e29] [cursor=pointer]
        - button "Допомога й відгук" [ref=e33] [cursor=pointer]
        - generic [ref=e38]:
          - 'link "Гість: Профіль" [ref=e39] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e40]: Г
          - link "Увійти" [ref=e41] [cursor=pointer]:
            - /url: /login?next=%2Fdash
    - generic [ref=e44]:
      - banner [ref=e46]:
        - generic [ref=e48]:
          - 'button "Вигляд: тема й доступність" [ref=e49] [cursor=pointer]'
          - link "Увійти" [ref=e53] [cursor=pointer]:
            - /url: /login?next=%2Fdash
        - paragraph [ref=e54]:
          - generic [ref=e55]: Гостьовий режим · прогрес лише в цьому браузері
          - generic [ref=e56]:
            - link "Увійти" [ref=e57] [cursor=pointer]:
              - /url: /login?next=%2Fdash
            - text: ·
            - link "Створити акаунт" [ref=e58] [cursor=pointer]:
              - /url: /register?next=%2Fdash
      - main [ref=e60]:
        - generic [ref=e61]:
          - generic [ref=e62]:
            - heading "Почнімо" [level=1] [ref=e63]
            - generic [ref=e64]: Зроблено 0 з 3
          - generic [ref=e65]:
            - region [ref=e66]:
              - paragraph [ref=e67]: Три кроки до плану підготовки
              - list [ref=e68]:
                - listitem [ref=e69]:
                  - link "Пройди перший тест ~5 хв · покаже слабкі теми" [ref=e70] [cursor=pointer]:
                    - /url: /quiz?pick=1
                    - generic [aria-hidden] [ref=e71]: "1"
                    - generic [ref=e72]:
                      - generic [ref=e73]: Пройди перший тест
                      - generic [ref=e74]: ~5 хв · покаже слабкі теми
                    - generic [aria-hidden] [ref=e75]: ›
                - listitem [ref=e76]:
                  - 'link "Обери теми співбесіди 3–5 тем: SQL, API, Playwright…" [ref=e77] [cursor=pointer]':
                    - /url: /dash?focus=edit
                    - generic [aria-hidden] [ref=e78]: "2"
                    - generic [ref=e79]:
                      - generic [ref=e80]: Обери теми співбесіди
                      - generic [ref=e81]: "3–5 тем: SQL, API, Playwright…"
                    - generic [aria-hidden] [ref=e82]: ›
                - listitem [ref=e83]:
                  - link "Додай дату співбесіди Складемо план по днях" [ref=e84] [cursor=pointer]:
                    - /url: /profile/interview
                    - generic [aria-hidden] [ref=e85]: "3"
                    - generic [ref=e86]:
                      - generic [ref=e87]: Додай дату співбесіди
                      - generic [ref=e88]: Складемо план по днях
                    - generic [aria-hidden] [ref=e89]: ›
            - region [ref=e90]:
              - paragraph [ref=e91]:
                - generic [ref=e92]: Наступний крок
                - generic [ref=e93]: ~5 хв
              - paragraph [ref=e94]: Перший тест
              - paragraph [ref=e95]: Обери тему і відповідай
              - link "ПОЧАТИ" [ref=e96] [cursor=pointer]:
                - /url: /quiz?pick=1
                - text: ПОЧАТИ
                - generic [aria-hidden] [ref=e97]: →
            - generic [ref=e98]:
              - paragraph [ref=e99]: ТВІЙ ТИЖДЕНЬ
              - paragraph [ref=e108]: Готовність, точність і слабкі теми з’являться тут після першого тесту.
          - paragraph [ref=e109]:
            - text: Показуємо всі теми.
            - button "Налаштувати фокус" [ref=e110] [cursor=pointer]
          - paragraph [ref=e111]:
            - generic [ref=e112]: Прогрес лише в цьому браузері ·
            - link "Створити акаунт" [ref=e113] [cursor=pointer]:
              - /url: /register?next=%2Fdash
      - contentinfo [ref=e114]:
        - generic [ref=e115]:
          - generic [ref=e116]:
            - link "qa-hub" [ref=e117] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e120]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e121]:
              - link "Telegram-канал" [ref=e122] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e125] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e126]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e127]:
                - button "UA" [pressed] [ref=e128] [cursor=pointer]
                - button "EN" [ref=e129] [cursor=pointer]
          - navigation "Акаунт" [ref=e130]:
            - paragraph [ref=e131]: Акаунт
            - link "Профіль" [ref=e132] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e133] [cursor=pointer]:
              - /url: /privacy.html
  - status
```

# Test source

```ts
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
  118 |         await expect(this.breadcrumb).toBeVisible();
  119 |         await expect(this.tabbar).toHaveCount(0);
  120 |         break;
  121 |       case 'tablet': {
  122 |         // Narrow rail: numbers instead of labels, so its links are named by aria-label.
  123 |         await expect(this.sidebar).toHaveAttribute('data-mode', 'narrow');
  124 |         const box = await this.sidebar.boundingBox();
> 125 |         expect(box?.width, 'narrow rail width').toBeLessThanOrEqual(72);
      |                                                 ^ Error: narrow rail width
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