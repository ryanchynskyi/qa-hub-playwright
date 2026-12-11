# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api/quiz-stat.spec.ts >> POST /quiz/check: correct-answer share >> a signed-in user's answer counts once, whatever the client sends as first
- Location: tests/api/quiz-stat.spec.ts:35:3

# Error details

```
TypeError: Cannot read properties of undefined (reading 'answered')
```

# Test source

```ts
  1  | import { QUESTION_STAT_MIN } from '../../src/api/schemas';
  2  | import { expect, test } from '../../src/fixtures';
  3  | 
  4  | // The stat is global and cumulative in the test DB, so every check is relative to what the
  5  | // question already has, never a literal number. Not prod-safe: `first: true` writes to it.
  6  | // shortcut: a random question keeps parallel tests off each other's aggregate; a collision is
  7  | // possible but rare, move to a per-test question pool if these ever flake.
  8  | test.describe('POST /quiz/check: correct-answer share', () => {
  9  |   let questionId: string;
  10 |   let correctIndex: number;
  11 | 
  12 |   test.beforeEach(async ({ api, catalog }) => {
  13 |     const { questions } = catalog;
  14 |     questionId = questions[Math.floor(Math.random() * questions.length)]!.id;
  15 |     correctIndex = await api.correctIndex(questionId);
  16 |     for (let i = 0; i < QUESTION_STAT_MIN; i++) {
  17 |       await api.checkAnswer(questionId, correctIndex, undefined, true);
  18 |     }
  19 |   });
  20 | 
  21 |   test(
  22 |     "a guest's first answer counts, a repeat and a skip do not",
  23 |     { tag: ['@REQ-QUIZ-09'] },
  24 |     async ({ api }) => {
  25 |       const before = (await api.checkAnswer(questionId, null)).stat!.answered;
  26 |       const first = await api.checkAnswer(questionId, correctIndex, undefined, true);
  27 |       expect(first.stat!.answered).toBe(before + 1);
  28 |       const repeat = await api.checkAnswer(questionId, correctIndex);
  29 |       expect(repeat.stat!.answered).toBe(before + 1);
  30 |       const skip = await api.checkAnswer(questionId, null, undefined, true);
  31 |       expect(skip.stat!.answered).toBe(before + 1);
  32 |     },
  33 |   );
  34 | 
  35 |   test(
  36 |     "a signed-in user's answer counts once, whatever the client sends as first",
  37 |     { tag: ['@REQ-QUIZ-09'] },
  38 |     async ({ api, user }) => {
> 39 |       const before = (await api.checkAnswer(questionId, null)).stat!.answered;
     |                                                                      ^ TypeError: Cannot read properties of undefined (reading 'answered')
  40 |       const first = await api.checkAnswer(questionId, correctIndex, user.token, false);
  41 |       expect(first.stat!.answered).toBe(before + 1);
  42 |       const again = await api.checkAnswer(questionId, correctIndex, user.token, true);
  43 |       expect(again.stat!.answered).toBe(before + 1);
  44 |     },
  45 |   );
  46 | });
  47 | 
```