# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/recall.spec.ts >> Recall: reveal >> Enter shows the answer
- Location: tests/e2e/recall.spec.ts:73:5

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByTestId('recall-card')
Expected: "back"
Received: "front"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" getByTestId('recall-card') with timeout 5000ms
  - waiting for getByTestId('recall-card')
    14 × locator resolved to <div class="qz-q rk-q" data-key="14rfc7m" data-state="front" data-topic="typescript" data-testid="recall-card">…</div>
       - unexpected value "front"

```

```yaml
- text: TypeScript · Об'єктні типи Нова
- 'heading "Яка різниця між полем phone?: string і phone: string | undefined? Чому це важливо для API-тестів?" [level=2]':
  - text: Яка різниця між полем
  - code: "phone?: string"
  - text: і
  - code: "phone: string | undefined"
  - text: "? Чому це важливо для API-тестів?"
- text: Спершу згадай
- paragraph: Скажи відповідь уголос або подумки, потім відкрий еталон і чесно порівняй.
- button "Показати відповідь"
- paragraph: Space або Enter · оцінки 1–3 з’являться після відповіді
- status
```

# Test source

```ts
  1   | // spec: specs/phase2-recall.md
  2   | // seed: tests/seed.spec.ts
  3   | import { expect, test } from '../../src/fixtures';
  4   | import { stripInlineCode } from '../../src/helpers/data';
  5   | import { readGuest } from '../../src/helpers/guest-storage';
  6   | import type { ApiClient } from '../../src/api/client';
  7   | import { RecallPage } from '../../src/pages/recall-page';
  8   | 
  9   | /** The API answer is markdown: a plain run of letters from it is what the UI text must contain. */
  10  | const plainFragment = (answer: string): string => {
  11  |   const fragment = answer.match(/[\p{L} ]{12,}/u)?.[0].trim();
  12  |   if (!fragment) throw new Error(`No plain fragment in the answer: ${answer}`);
  13  |   return fragment;
  14  | };
  15  | 
  16  | const cardById = async (api: ApiClient, id: string) => {
  17  |   const card = (await api.recallCards()).find((c) => c.id === id);
  18  |   if (!card) throw new Error(`Card ${id} is not in the API`);
  19  |   return card;
  20  | };
  21  | 
  22  | test.describe('Recall: card front', () => {
  23  |   test(
  24  |     'the front shows the question and hides the answer',
  25  |     { tag: ['@REQ-REC-04'] },
  26  |     async ({ recall, api }) => {
  27  |       // 1. Open /recall and click recall-start (default preset core, count all)
  28  |       await recall.goto();
  29  |       const size = await recall.startSession();
  30  | 
  31  |       // 2. Read recall-card[data-key] and look the card up in the API
  32  |       const id = await recall.currentCardId();
  33  |       const card = await cardById(api, id);
  34  |       await expect(recall.card).toHaveAttribute('data-state', 'front');
  35  |       await expect(recall.question).toHaveText(stripInlineCode(card.question));
  36  |       await expect(recall.reveal).toBeVisible();
  37  |       await expect(recall.back).toBeHidden();
  38  |       await expect(recall.answer).toBeHidden();
  39  |       await expect(recall.rates).toHaveCount(0);
  40  |       await expect(recall.card).not.toContainText(plainFragment(card.answer));
  41  |       await expect(recall.progress).toHaveAttribute('data-value', '1');
  42  |       await expect(recall.progress).toHaveAttribute('data-total', String(size));
  43  |     },
  44  |   );
  45  | });
  46  | 
  47  | test.describe('Recall: reveal', () => {
  48  |   test(
  49  |     'the button shows the model answer and the three rating buttons',
  50  |     { tag: ['@REQ-REC-04'] },
  51  |     async ({ recall, api }) => {
  52  |       // 1. Open /recall, click recall-start, remember the card id
  53  |       await recall.goto();
  54  |       await recall.startSession();
  55  |       const id = await recall.currentCardId();
  56  |       const card = await cardById(api, id);
  57  | 
  58  |       // 2. Click recall-reveal
  59  |       await recall.showAnswer();
  60  |       await expect(recall.answer).toBeVisible();
  61  |       await expect(recall.answer).toContainText(plainFragment(card.answer));
  62  |       await expect(recall.question).toHaveText(stripInlineCode(card.question));
  63  |       await expect(recall.rates).toHaveCount(3);
  64  |       for (const n of [1, 3, 5]) {
  65  |         await expect(recall.rate(n)).toBeEnabled();
  66  |       }
  67  |       await expect(recall.reveal).toHaveCount(0);
  68  |       await expect(recall.progress).toHaveAttribute('data-value', '1');
  69  |     },
  70  |   );
  71  | 
  72  |   for (const key of ['Space', 'Enter'] as const) {
  73  |     test(`${key} shows the answer`, { tag: ['@REQ-REC-04'] }, async ({ recall }) => {
  74  |       // 1. Open /recall, click recall-start
  75  |       await recall.goto();
  76  |       await recall.startSession();
  77  | 
  78  |       // 2. Press the key without focusing any element
  79  |       await recall.showAnswer(key);
  80  |       await expect(recall.rates).toHaveCount(3);
  81  | 
  82  |       // Negative: Space again changes nothing
  83  |       await recall.page.keyboard.press('Space');
> 84  |       await expect(recall.card).toHaveAttribute('data-state', 'back');
      |                                 ^ Error: expect(locator).toHaveAttribute(expected) failed
  85  |       await expect(recall.progress).toHaveAttribute('data-value', '1');
  86  |     });
  87  |   }
  88  | });
  89  | 
  90  | test.describe('Recall: rating', () => {
  91  |   test(
  92  |     'a rating moves to the next card and the counter updates',
  93  |     { tag: ['@REQ-REC-05'] },
  94  |     async ({ page, recall }) => {
  95  |       // 1. Open /recall, click recall-start, remember card id A
  96  |       await recall.goto();
  97  |       const size = await recall.startSession();
  98  |       const a = await recall.currentCardId();
  99  | 
  100 |       // 2. Reveal and rate «Знаю» (5)
  101 |       await recall.showAnswer();
  102 |       await recall.rateCard(5);
  103 |       await expect(recall.progress).toHaveAttribute('data-value', '2');
  104 |       await expect(recall.progress).toHaveAttribute('data-total', String(size));
  105 |       await expect(recall.card).toHaveAttribute('data-state', 'front');
  106 |       await expect(recall.card).not.toHaveAttribute('data-key', a);
  107 |       await expect(recall.bar.nth(0)).toHaveAttribute('data-state', 'pass');
  108 |       await expect(recall.bar.nth(1)).toHaveAttribute('data-state', 'current');
  109 |       await expect
  110 |         .poll(async () => {
  111 |           const state = (await readGuest(page))?.cards[a];
  112 |           return state && { rating: state.rating, reviews: state.reviews };
  113 |         })
  114 |         .toEqual({ rating: 5, reviews: 1 });
  115 |     },
  116 |   );
  117 | 
  118 |   test('digit keys rate the card', { tag: ['@REQ-REC-05'] }, async ({ recall }) => {
  119 |     // 1. Open /recall, click recall-start
  120 |     await recall.goto();
  121 |     const size = await recall.startSession();
  122 |     expect(size, 'cards in the core session').toBeGreaterThanOrEqual(3);
  123 | 
  124 |     // 2. Press Space, then a digit 1-3: «Частково» (key 2), «Знаю» (3) and «Не знаю» (1)
  125 |     const digits = [
  126 |       [3, 'part'],
  127 |       [5, 'pass'],
  128 |       [1, 'fail'],
  129 |     ] as const;
  130 |     for (const [i, [rating, state]] of digits.entries()) {
  131 |       await recall.showAnswer('Space');
  132 |       await recall.rateCard(rating, true);
  133 |       await expect(recall.bar.nth(i)).toHaveAttribute('data-state', state);
  134 |     }
  135 |     await expect(recall.progress).toHaveAttribute('data-value', '4');
  136 |     // The card rated 1 was put back: one more place in the session
  137 |     await expect(recall.progress).toHaveAttribute('data-total', String(size + 1));
  138 |   });
  139 | 
  140 |   test(
  141 |     'a card rated 1 comes back in the same session',
  142 |     { tag: ['@REQ-REC-05'] },
  143 |     async ({ recall }) => {
  144 |       // 1. Open /recall, click recall-start, remember card id A, reveal, rate 1
  145 |       await recall.goto();
  146 |       const size = await recall.startSession();
  147 |       expect(size, 'cards in the core session').toBeGreaterThanOrEqual(4);
  148 |       const a = await recall.currentCardId();
  149 |       await recall.showAnswer();
  150 |       await recall.rateCard(1);
  151 |       await expect(recall.progress).toHaveAttribute('data-value', '2');
  152 |       await expect(recall.progress).toHaveAttribute('data-total', String(size + 1));
  153 |       await expect(recall.bar.nth(0)).toHaveAttribute('data-state', 'fail');
  154 |       await expect(recall.bar).toHaveCount(size + 1);
  155 | 
  156 |       // 2. Rate the next three cards 5: the app puts a card rated 1 back three places later, once
  157 |       for (let i = 0; i < 3; i++) {
  158 |         await recall.showAnswer();
  159 |         await recall.rateCard(5);
  160 |       }
  161 |       await expect(recall.progress).toHaveAttribute('data-value', '5');
  162 |       await expect(recall.card).toHaveAttribute('data-key', a);
  163 |       await expect(recall.card).toHaveAttribute('data-state', 'front');
  164 | 
  165 |       // 3. Rate it 1 again: it does not come back a second time
  166 |       await recall.showAnswer();
  167 |       await recall.rateCard(1, false, false);
  168 |       await expect(recall.progress).toHaveAttribute('data-total', String(size + 1));
  169 |       await expect(recall.bar).toHaveCount(size + 1);
  170 |     },
  171 |   );
  172 | 
  173 |   test(
  174 |     'a signed-in rating is saved on the server and survives a reload',
  175 |     { tag: ['@REQ-REC-05'] },
  176 |     async ({ authedPage, api, user }) => {
  177 |       const recall = new RecallPage(authedPage);
  178 |       // 1. Open /recall, click recall-start, remember card A, reveal, rate 5
  179 |       await recall.goto();
  180 |       await recall.startSession();
  181 |       const a = await recall.currentCardId();
  182 |       await recall.showAnswer();
  183 |       await recall.rateCard(5);
  184 |       await expect
```