# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/kb-switcher.spec.ts >> KB-07: article switcher of a chapter >> KB-3 Усі shows every article without counting them as read; Згорнути returns to one
- Location: tests/e2e/kb-switcher.spec.ts:69:3

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('kb-toggle-all')
Expected: "false"
Received: "true"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" getByTestId('kb-toggle-all') with timeout 5000ms
  - waiting for getByTestId('kb-toggle-all')
    14 × locator resolved to <button type="button" class="kbsw-all" aria-pressed="true" data-testid="kb-toggle-all" aria-label="Усі: Згорнути всі">Усі</button>
       - unexpected value "true"

```

```yaml
- 'button "Усі: Згорнути всі" [pressed]': Усі
```

# Test source

```ts
  1   | // spec: specs/phase2-resume.md
  2   | // seed: tests/seed.spec.ts
  3   | import { expect, test } from '../../src/fixtures';
  4   | import type { Catalog } from '../../src/api/schemas';
  5   | import { readGuest } from '../../src/helpers/guest-storage';
  6   | import type { KbPage } from '../../src/pages/kb-page';
  7   | 
  8   | type Chapter = Catalog['chapters'][number];
  9   | 
  10  | function firstChapter(catalog: Catalog, fits: (count: number) => boolean): Chapter {
  11  |   const chapter = catalog.chapters.find((c) => fits(c.articleCount));
  12  |   if (!chapter) throw new Error('No chapter with the needed number of articles');
  13  |   return chapter;
  14  | }
  15  | 
  16  | /** Opens the chapter and returns its article ids once all of them are in the DOM. */
  17  | async function open(kb: KbPage, chapter: Chapter): Promise<string[]> {
  18  |   await kb.gotoChapter(chapter.topicId, chapter.id);
  19  |   await expect(kb.articles).toHaveCount(chapter.articleCount);
  20  |   return kb.articleIds();
  21  | }
  22  | 
  23  | async function expectOnlyOpen(kb: KbPage, articleId: string): Promise<void> {
  24  |   await expect(kb.openArticles).toHaveCount(1);
  25  |   await expect(kb.openArticles).toHaveAttribute('data-key', articleId);
  26  | }
  27  | 
  28  | test.describe('KB-07: article switcher of a chapter', () => {
  29  |   test(
  30  |     'KB-1 kb-article-pick shows exactly the picked article',
  31  |     { tag: ['@REQ-KB-07'] },
  32  |     async ({ kb, catalog }) => {
  33  |       // 1. Guest: open the first chapter with at least 3 articles
  34  |       const ids = await open(
  35  |         kb,
  36  |         firstChapter(catalog, (n) => n >= 3),
  37  |       );
  38  |       await expectOnlyOpen(kb, ids[0]!);
  39  |       await expect(kb.pick(ids[0]!)).toHaveAttribute('aria-pressed', 'true');
  40  | 
  41  |       // 2. Click pick(ids[2])
  42  |       await kb.pick(ids[2]!).click();
  43  |       await expectOnlyOpen(kb, ids[2]!);
  44  |       await expect(kb.article(ids[0]!)).toBeHidden();
  45  |       await expect(kb.pick(ids[2]!)).toHaveAttribute('aria-pressed', 'true');
  46  |       await expect(kb.pick(ids[0]!)).toHaveAttribute('aria-pressed', 'false');
  47  |     },
  48  |   );
  49  | 
  50  |   test(
  51  |     'KB-2 kb-article-next walks to the next article and is absent on the last',
  52  |     { tag: ['@REQ-KB-07'] },
  53  |     async ({ kb, catalog }) => {
  54  |       // 1. Guest: open the first chapter with at least 3 articles
  55  |       const ids = await open(
  56  |         kb,
  57  |         firstChapter(catalog, (n) => n >= 3),
  58  |       );
  59  | 
  60  |       // 2. Click «next» of every article but the last, which has none
  61  |       for (const [i, next] of ids.slice(1).entries()) {
  62  |         await kb.nextIn(ids[i]!).click();
  63  |         await expectOnlyOpen(kb, next);
  64  |       }
  65  |       await expect(kb.nextIn(ids.at(-1)!)).toHaveCount(0);
  66  |     },
  67  |   );
  68  | 
  69  |   test(
  70  |     'KB-3 Усі shows every article without counting them as read; Згорнути returns to one',
  71  |     { tag: ['@REQ-KB-07'] },
  72  |     async ({ page, kb, catalog }) => {
  73  |       const readIds = async () => Object.keys((await readGuest(page))?.articlesRead ?? {}).sort();
  74  | 
  75  |       // 1. Guest: open the first chapter with at least 3 articles
  76  |       const ids = await open(
  77  |         kb,
  78  |         firstChapter(catalog, (n) => n >= 3),
  79  |       );
  80  |       await expect.poll(readIds).toEqual([ids[0]!]);
  81  | 
  82  |       // 2. Click toggleAll
  83  |       await kb.toggleAll.click();
  84  |       await expect(kb.toggleAll).toHaveAttribute('aria-pressed', 'true');
  85  |       await expect(kb.openArticles).toHaveCount(ids.length);
  86  |       expect(await readIds()).toEqual([ids[0]!]);
  87  | 
  88  |       // 3. Click collapseIn(ids[2]): showing one counts as reading it, and only it
  89  |       await kb.collapseIn(ids[2]!).click();
> 90  |       await expect(kb.toggleAll).toHaveAttribute('aria-pressed', 'false');
      |                                  ^ Error: expect(locator).toHaveAttribute(expected) failed
  91  |       await expectOnlyOpen(kb, ids[2]!);
  92  |       await expect.poll(readIds).toEqual([ids[0]!, ids[2]!].sort());
  93  |     },
  94  |   );
  95  | 
  96  |   test(
  97  |     'KB-4 a deep link opens its article, not the first',
  98  |     { tag: ['@REQ-KB-07'] },
  99  |     async ({ page, kb, api, catalog }) => {
  100 |       // 1. Guest, fresh context: open the deep link to the second article
  101 |       const chapter = firstChapter(catalog, (n) => n >= 3);
  102 |       const ids = (await api.chapter(chapter.id)).articles.map((a) => a.id);
  103 |       await kb.gotoChapter(chapter.topicId, chapter.id, 1);
  104 |       await expectOnlyOpen(kb, ids[1]!);
  105 |       await expect(kb.pick(ids[1]!)).toHaveAttribute('aria-pressed', 'true');
  106 |       await expect
  107 |         .poll(async () => Object.keys((await readGuest(page))?.articlesRead ?? {}))
  108 |         .toEqual([ids[1]!]);
  109 |     },
  110 |   );
  111 | 
  112 |   test(
  113 |     'KB-5 a chapter with a single article has no switcher',
  114 |     { tag: ['@REQ-KB-07'] },
  115 |     async ({ kb, catalog }) => {
  116 |       // 1. Guest: open the first chapter with one article; it has rendered and has no switcher
  117 |       const chapter = firstChapter(catalog, (n) => n === 1);
  118 |       await kb.gotoChapter(chapter.topicId, chapter.id);
  119 |       await expect(kb.openArticles).toHaveCount(1);
  120 |       await expect(kb.switcher).toHaveCount(0);
  121 |     },
  122 |   );
  123 | });
  124 | 
```