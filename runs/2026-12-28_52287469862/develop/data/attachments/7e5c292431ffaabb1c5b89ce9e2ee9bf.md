# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/donate.spec.ts >> FB-13 Donate sheet by hand and links >> «Підтримати» stores the acceptance and nothing revives the offer
- Location: tests/e2e/donate.spec.ts:278:3

# Error details

```
Error: expect(received).toContain(expected) // indexOf

Expected value: "https://send.monobank.ua/jar/539vSgwJpm"
Received array: ["https://send.monobank.ua/8XNQ4uPrK2"]

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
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
          - button "AI скоро" [ref=e37] [cursor=pointer]
      - generic [ref=e39]:
        - button "Підтримати автора" [active] [ref=e40] [cursor=pointer]
        - button "Допомога й відгук" [ref=e45] [cursor=pointer]
        - group "Мова" [ref=e48]:
          - button "UA" [pressed] [ref=e49] [cursor=pointer]
          - button "EN" [ref=e50] [cursor=pointer]
        - generic [ref=e51]:
          - 'link "PW Tester: Профіль" [ref=e52] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e53]: PT
            - generic [ref=e54]: PW Tester
            - generic [ref=e56]: pw-4ca33a3b@example.test
          - button "Вийти" [ref=e57] [cursor=pointer]
    - generic [ref=e60]:
      - banner [ref=e62]:
        - 'button "Вигляд: тема й доступність" [ref=e65] [cursor=pointer]'
      - main [ref=e70]:
        - generic [ref=e71]:
          - generic [ref=e72]:
            - heading "Почнімо" [level=1] [ref=e73]
            - generic [ref=e74]: Зроблено 0 з 3
          - generic [ref=e75]:
            - region [ref=e76]:
              - paragraph [ref=e77]: Три кроки до плану підготовки
              - list [ref=e78]:
                - listitem [ref=e79]:
                  - link "Пройди перший тест ~5 хв · покаже слабкі теми" [ref=e80] [cursor=pointer]:
                    - /url: /quiz?pick=1
                    - generic [aria-hidden] [ref=e81]: "1"
                    - generic [ref=e82]:
                      - generic [ref=e83]: Пройди перший тест
                      - generic [ref=e84]: ~5 хв · покаже слабкі теми
                    - generic [aria-hidden] [ref=e85]: ›
                - listitem [ref=e86]:
                  - 'link "Обери теми співбесіди 3–5 тем: SQL, API, Playwright…" [ref=e87] [cursor=pointer]':
                    - /url: /dash?focus=edit
                    - generic [aria-hidden] [ref=e88]: "2"
                    - generic [ref=e89]:
                      - generic [ref=e90]: Обери теми співбесіди
                      - generic [ref=e91]: "3–5 тем: SQL, API, Playwright…"
                    - generic [aria-hidden] [ref=e92]: ›
                - listitem [ref=e93]:
                  - link "Додай дату співбесіди Складемо план по днях" [ref=e94] [cursor=pointer]:
                    - /url: /profile/interview
                    - generic [aria-hidden] [ref=e95]: "3"
                    - generic [ref=e96]:
                      - generic [ref=e97]: Додай дату співбесіди
                      - generic [ref=e98]: Складемо план по днях
                    - generic [aria-hidden] [ref=e99]: ›
            - region [ref=e100]:
              - paragraph [ref=e101]:
                - generic [ref=e102]: Наступний крок
                - generic [ref=e103]: ~5 хв
              - paragraph [ref=e104]: Перший тест
              - paragraph [ref=e105]: Обери тему і відповідай
              - link "ПОЧАТИ" [ref=e106] [cursor=pointer]:
                - /url: /quiz?pick=1
                - text: ПОЧАТИ
                - generic [aria-hidden] [ref=e107]: →
            - generic [ref=e108]:
              - paragraph [ref=e109]: ТВІЙ ТИЖДЕНЬ
              - paragraph [ref=e118]: Готовність, точність і слабкі теми з’являться тут після першого тесту.
          - paragraph [ref=e119]:
            - text: Показуємо всі теми.
            - button "Налаштувати фокус" [ref=e120] [cursor=pointer]
      - contentinfo [ref=e121]:
        - generic [ref=e122]:
          - generic [ref=e123]:
            - link "qa-hub" [ref=e124] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e132]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e133]:
              - link "Telegram-канал" [ref=e134] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e137] [cursor=pointer]:
                - /url: https://send.monobank.ua/8XNQ4uPrK2
                - generic [aria-hidden] [ref=e138]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e139]:
                - button "UA" [pressed] [ref=e140] [cursor=pointer]
                - button "EN" [ref=e141] [cursor=pointer]
          - navigation "Акаунт" [ref=e142]:
            - paragraph [ref=e143]: Акаунт
            - link "Профіль" [ref=e144] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e145] [cursor=pointer]:
              - /url: /privacy.html
  - status
```

# Test source

```ts
  189 |     { answered: 'later', daysAgo: 8 },
  190 |     { answered: 'accepted', daysAgo: 91 },
  191 |   ]) {
  192 |     test(
  193 |       `The offer returns when the key says ${answered} ${daysAgo} days ago`,
  194 |       { tag: ['@REQ-FB-12'] },
  195 |       async ({ api, catalog, authedPage, quiz, shell }) => {
  196 |         await writeStorage(authedPage, OFFER_KEY, `${answered}:${Date.now() - daysAgo * DAY_MS}`);
  197 |         await finishSession(quiz, api, catalog.sections[0]!.id);
  198 |         await expect(shell.donateSheet).toBeVisible();
  199 |         await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
  200 |       },
  201 |     );
  202 |   }
  203 | 
  204 |   for (const { way, close } of [
  205 |     { way: '×', close: (shell: Shell) => shell.donateClose.click() },
  206 |     { way: 'Escape', close: (shell: Shell) => shell.page.keyboard.press('Escape') },
  207 |   ]) {
  208 |     test(
  209 |       `${way} puts the automatic offer off`,
  210 |       { tag: ['@REQ-FB-12'] },
  211 |       async ({ api, catalog, authedPage, quiz, shell }) => {
  212 |         // 1. Finish a session and close the offer
  213 |         await finishSession(quiz, api, catalog.sections[0]!.id);
  214 |         await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
  215 |         await close(shell);
  216 |         await expect(shell.donateSheet).toHaveCount(0);
  217 |         await expect.poll(() => readStorage(authedPage, OFFER_KEY)).toMatch(/^later:\d+$/);
  218 |       },
  219 |     );
  220 |   }
  221 | 
  222 |   test(
  223 |     'A due reply to feedback is offered before the donate sheet',
  224 |     { tag: ['@REQ-FB-12'] },
  225 |     async ({ page, api, adminToken, user, signIn, dashboard, replyOffer, shell }) => {
  226 |       // 1. Arrange: the user sends feedback and the owner replies
  227 |       const { id } = await api.sendFeedback(5, user.token);
  228 |       await api.replyToFeedback(adminToken, id, uniqueText('reply'));
  229 | 
  230 |       // 2. Sign in with the donate offer due as well
  231 |       await signIn(user);
  232 |       await dashboard.goto();
  233 |       await expect(dashboard.root).toBeVisible();
  234 |       await writeStorage(page, OFFER_KEY, 'due');
  235 |       await page.reload();
  236 |       await expect(replyOffer.sheet).toBeVisible();
  237 |       await expect(shell.donateSheet).toHaveCount(0);
  238 | 
  239 |       // 3. Put the reply off
  240 |       await replyOffer.later.click();
  241 |       await expect(replyOffer.sheet).toHaveCount(0);
  242 |       await expect(shell.donateSheet).toBeVisible();
  243 |       await expect(shell.donateSheet).toHaveAttribute('data-key', 'auto');
  244 |     },
  245 |   );
  246 | });
  247 | 
  248 | test.describe('FB-13 Donate sheet by hand and links', () => {
  249 |   test(
  250 |     "The rail row and the footer link go to the target of the page's language, and × snoozes",
  251 |     { tag: ['@REQ-FB-13'] },
  252 |     async ({ page, dashboard, shell }) => {
  253 |       // 1. Open the sheet from the rail; no link is clicked
  254 |       await dashboard.goto();
  255 |       await expect(shell.donateRail).toBeVisible();
  256 |       await shell.donateRail.click();
  257 |       await expect(shell.donateSheet).toHaveAttribute('data-key', 'manual');
  258 |       await expect(shell.donateGo).toHaveAttribute('href', JAR);
  259 |       await expect(shell.donateGo).toHaveAttribute('target', '_blank');
  260 |       await expect(shell.donateGo).toHaveAttribute('rel', 'noopener noreferrer');
  261 |       await expect(shell.footerDonate).toHaveAttribute('href', JAR);
  262 |       await expect(shell.footerDonate).toHaveAttribute('target', '_blank');
  263 |       await expect(shell.footerDonate).toHaveAttribute('rel', 'noopener');
  264 | 
  265 |       // 2. Close with ×
  266 |       await shell.donateClose.click();
  267 |       await expect(shell.donateSheet).toHaveCount(0);
  268 |       await expect.poll(() => readStorage(page, OFFER_KEY)).toMatch(/^later:\d+$/);
  269 | 
  270 |       // 3. The English page
  271 |       await page.goto('en/dash');
  272 |       await shell.donateRail.click();
  273 |       await expect(shell.donateGo).toHaveAttribute('href', COFFEE);
  274 |       await expect(shell.footerDonate).toHaveAttribute('href', COFFEE);
  275 |     },
  276 |   );
  277 | 
  278 |   test(
  279 |     '«Підтримати» stores the acceptance and nothing revives the offer',
  280 |     { tag: ['@REQ-FB-13'] },
  281 |     async ({ api, catalog, authedPage, quiz, shell }) => {
  282 |       // 1. Open the sheet and follow «Підтримати»; the outside host is answered locally
  283 |       const asked = await interceptHost(authedPage, 'monobank.ua');
  284 |       await shell.donateRail.click();
  285 |       await expect(shell.donateGo).toBeVisible();
  286 |       const popup = authedPage.waitForEvent('popup');
  287 |       await shell.donateGo.click();
  288 |       const tab = await popup;
> 289 |       await expect.poll(() => asked).toContain(JAR);
      |                                      ^ Error: expect(received).toContain(expected) // indexOf
  290 |       await tab.close();
  291 |       await expect(shell.donateSheet).toHaveCount(0);
  292 |       await expect.poll(() => readStorage(authedPage, OFFER_KEY)).toMatch(/^accepted:\d+$/);
  293 |       const accepted = await readStorage(authedPage, OFFER_KEY);
  294 | 
  295 |       // 2. Open it again and close with ×
  296 |       await shell.donateRail.click();
  297 |       await shell.donateClose.click();
  298 |       await expect(shell.donateSheet).toHaveCount(0);
  299 |       expect(await readStorage(authedPage, OFFER_KEY)).toBe(accepted);
  300 | 
  301 |       // 3. Finish a session
  302 |       await finishSession(quiz, api, catalog.sections[0]!.id);
  303 |       await expectSessions(authedPage, 1);
  304 |       await expect(quiz.results).toBeVisible();
  305 |       await expect(shell.donateSheet).toHaveCount(0);
  306 |       expect(await readStorage(authedPage, OFFER_KEY)).toBe(accepted);
  307 |     },
  308 |   );
  309 | 
  310 |   test.describe('phone', () => {
  311 |     test.use({ viewport: { width: 390, height: 844 }, device: 'phone' });
  312 | 
  313 |     test(
  314 |       'On a phone the «Ще» row opens the sheet and closing returns focus to «Ще»',
  315 |       { tag: ['@REQ-FB-13'] },
  316 |       async ({ dashboard, shell }) => {
  317 |         // 1. Open the dashboard
  318 |         await dashboard.goto();
  319 |         await expect(shell.moreButton).toBeVisible();
  320 |         await expect(shell.donateRail).toHaveCount(0);
  321 | 
  322 |         // 2. Open the «Ще» sheet and pick the donate row
  323 |         await shell.openMoreSheet();
  324 |         await expect(shell.moreDonate).toBeVisible();
  325 |         await shell.moreDonate.click();
  326 |         await expect(shell.moreSheet).toHaveCount(0);
  327 |         await expect(shell.donateSheet).toBeVisible();
  328 |         await expect(shell.donateSheet).toHaveAttribute('data-key', 'manual');
  329 | 
  330 |         // A click on the backdrop keeps the sheet
  331 |         await shell.donateScrim.click({ position: { x: 10, y: 10 } });
  332 |         await expect(shell.donateSheet).toBeVisible();
  333 | 
  334 |         // 3. Close with ×
  335 |         await shell.donateClose.click();
  336 |         await expect(shell.donateSheet).toHaveCount(0);
  337 |         await expect(shell.moreButton).toBeFocused();
  338 |       },
  339 |     );
  340 |   });
  341 | });
  342 | 
```