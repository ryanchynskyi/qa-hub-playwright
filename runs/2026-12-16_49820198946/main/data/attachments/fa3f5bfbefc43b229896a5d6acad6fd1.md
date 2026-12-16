# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/course-article.spec.ts >> CRS-03 Article step >> Unknown chapter or article number lands on the course page
- Location: tests/e2e/course-article.spec.ts:157:3

# Error details

```
Error: expect(page).toHaveURL(expected) failed

Expected: predicate to succeed
Received: "http://localhost:4273/course/playwright/nope/article/1"
Timeout:  5000ms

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
        - button "Підтримати автора" [ref=e40] [cursor=pointer]
        - button "Допомога й відгук" [ref=e45] [cursor=pointer]
        - group "Мова" [ref=e48]:
          - button "UA" [pressed] [ref=e49] [cursor=pointer]
          - button "EN" [ref=e50] [cursor=pointer]
        - generic [ref=e51]:
          - 'link "PW Tester: Профіль" [ref=e52] [cursor=pointer]':
            - /url: /profile
            - generic [aria-hidden] [ref=e53]: PT
            - generic [ref=e54]: PW Tester
            - generic [ref=e56]: pw-d31f8ffa@example.test
          - button "Вийти" [ref=e57] [cursor=pointer]
    - generic [ref=e60]:
      - banner [ref=e62]:
        - generic [ref=e63]:
          - paragraph [ref=e64]: qa-hub / Курси
          - 'button "Вигляд: тема й доступність" [ref=e66] [cursor=pointer]'
      - main [ref=e71]:
        - status [ref=e72]:
          - paragraph [ref=e73]: $ qa-hub open
          - heading "Сторінку не знайдено" [level=1] [ref=e74]
          - paragraph [ref=e75]: "Такої адреси на сайті немає: можливо, посилання застаріло або в ньому одруківка."
          - generic [ref=e77]:
            - link "На головну" [ref=e78] [cursor=pointer]:
              - /url: /
            - link "База знань" [ref=e79] [cursor=pointer]:
              - /url: /kb
            - link "Квізи" [ref=e80] [cursor=pointer]:
              - /url: /quiz
      - contentinfo [ref=e81]:
        - generic [ref=e82]:
          - generic [ref=e83]:
            - link "qa-hub" [ref=e84] [cursor=pointer]:
              - /url: /dash
            - paragraph [ref=e92]: Платформа підготовки до співбесіди QA Engineer.
            - generic [ref=e93]:
              - link "Telegram-канал" [ref=e94] [cursor=pointer]:
                - /url: https://t.me/qa_interview_hub
              - link "Підтримати проєкт" [ref=e97] [cursor=pointer]:
                - /url: https://send.monobank.ua/jar/539vSgwJpm
                - generic [aria-hidden] [ref=e98]: 💙
                - text: Підтримати проєкт
              - group "Мова" [ref=e99]:
                - button "UA" [pressed] [ref=e100] [cursor=pointer]
                - button "EN" [ref=e101] [cursor=pointer]
          - navigation "Акаунт" [ref=e102]:
            - paragraph [ref=e103]: Акаунт
            - link "Профіль" [ref=e104] [cursor=pointer]:
              - /url: /profile
            - link "Конфіденційність" [ref=e105] [cursor=pointer]:
              - /url: /privacy.html
  - status
```

# Test source

```ts
  77  |       );
  78  | 
  79  |       // 3. Read the course record through the ApiClient
  80  |       await expect
  81  |         .poll(async () =>
  82  |           Object.keys(
  83  |             (await api.progress(user.token)).courses.playwright?.articlesRead ?? {},
  84  |           ).sort(),
  85  |         )
  86  |         .toEqual([first, second].sort());
  87  |       const progress = await api.progress(user.token);
  88  |       expect(Object.keys(progress.articlesRead)).toEqual(expect.arrayContaining([first, second]));
  89  |     },
  90  |   );
  91  | 
  92  |   test(
  93  |     'Last article continues to the next existing step; programme shows the article steps done',
  94  |     { tag: '@REQ-CRS-03' },
  95  |     async ({ courseStep, coursePage, course, user, signIn, page }) => {
  96  |       const full = chapterOf(course, 'full');
  97  |       const noCode = chapterOf(course, 'noCode');
  98  |       const lastFull = full.articles.at(-1)!;
  99  |       const lastNoCode = noCode.articles.at(-1)!;
  100 |       await signIn(user);
  101 | 
  102 |       // 1. Open the last article of the full chapter and read course-next
  103 |       await courseStep.gotoArticle(full.id, full.articles.length);
  104 |       await expect(courseStep.article).toHaveAttribute('data-key', lastFull);
  105 |       await expect(courseStep.next).toHaveAttribute('data-key', 'practice');
  106 | 
  107 |       // 2. Open the last article of the noCode chapter
  108 |       await courseStep.gotoArticle(noCode.id, noCode.articles.length);
  109 |       await expect(courseStep.article).toHaveAttribute('data-key', lastNoCode);
  110 |       await expect(courseStep.next).toHaveAttribute('data-key', 'test');
  111 | 
  112 |       // 3. Open /course/playwright and look at the full chapter row steps
  113 |       await coursePage.goto();
  114 |       await expect(coursePage.chapters).toHaveCount(course.length);
  115 |       await coursePage.toggle(full.id).click();
  116 |       // table per chip: [key, state]; only the opened (last) article is done
  117 |       const chips: [StepKey, string][] = [
  118 |         ...full.articles.map((a): [StepKey, string] => [
  119 |           articleStep(a),
  120 |           a === lastFull ? 'done' : 'todo',
  121 |         ]),
  122 |         ['practice', 'todo'],
  123 |         ['test', 'todo'],
  124 |         ['cards', 'todo'],
  125 |       ];
  126 |       for (const [key, state] of chips) {
  127 |         await expect(coursePage.step(full.id, key)).toHaveAttribute('data-state', state);
  128 |       }
  129 | 
  130 |       // 4. A chip opens its step: the first article's chip lands on article 1 (CRS-010)
  131 |       await coursePage.step(full.id, articleStep(full.articles[0]!)).click();
  132 |       await expect(page).toHaveURL(new RegExp(`/${full.id}/article/1$`));
  133 |       await expect(courseStep.article).toHaveAttribute('data-key', full.articles[0]!);
  134 |     },
  135 |   );
  136 | 
  137 |   test(
  138 |     'Guest on chapter 3 gets the guest box, not the article; chapters 1-2 stay open',
  139 |     { tag: '@REQ-CRS-03' },
  140 |     async ({ courseStep, course }) => {
  141 |       // 1. As a guest open /course/playwright/<first locked chapter>/article/1
  142 |       await courseStep.gotoArticle(chapterAt(course, GUEST_CHAPTERS + 1).id, 1);
  143 |       await expect(courseStep.root).toBeVisible();
  144 |       await expect(courseStep.guestBox).toBeVisible();
  145 |       await expect(courseStep.guestLogin).toBeVisible();
  146 |       await expect(courseStep.guestRegister).toBeVisible();
  147 |       await expect(courseStep.article).toHaveCount(0);
  148 |       await expect(courseStep.outlineItems).toHaveCount(0);
  149 | 
  150 |       // 2. As a guest open /course/playwright/<last open chapter>/article/1
  151 |       await courseStep.gotoArticle(chapterAt(course, GUEST_CHAPTERS).id, 1);
  152 |       await expect(courseStep.article).toBeVisible();
  153 |       await expect(courseStep.guestBox).toHaveCount(0);
  154 |     },
  155 |   );
  156 | 
  157 |   test(
  158 |     'Unknown chapter or article number lands on the course page',
  159 |     { tag: '@REQ-CRS-03' },
  160 |     async ({ courseStep, coursePage, course, user, signIn, page }) => {
  161 |       const full = chapterOf(course, 'full');
  162 |       const noCode = chapterOf(course, 'noCode');
  163 |       const noCards = chapterOf(course, 'noCards');
  164 |       // table per visit: what is opened; every one ends on the course page
  165 |       const missing = [
  166 |         () => courseStep.gotoArticle('nope', 1),
  167 |         () => courseStep.gotoArticle(full.id, full.articles.length + 1),
  168 |         () => courseStep.gotoArticle(full.id, 0),
  169 |         () => courseStep.gotoStep(noCode.id, 'practice'),
  170 |         () => courseStep.gotoStep(noCards.id, 'cards'),
  171 |       ];
  172 |       await signIn(user);
  173 | 
  174 |       // 1-3. Open the missing chapter, the article after the last and before the first, the steps that do not exist
  175 |       for (const open of missing) {
  176 |         await open();
> 177 |         await expect(page).toHaveURL(onCoursePage);
      |                            ^ Error: expect(page).toHaveURL(expected) failed
  178 |         await expect(coursePage.root).toBeVisible();
  179 |         await expect(courseStep.article).toHaveCount(0);
  180 |       }
  181 |     },
  182 |   );
  183 | });
  184 | 
```