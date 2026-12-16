import type { ApiClient } from '../../src/api/client';
import { QUESTION_STAT_MIN, type Catalog } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';

// The stat is global and cumulative, and the server counts an answerer once per question and day:
// an account by its id, a guest by the IP, which every local test shares. Not prod-safe: it writes.
// shortcut: a random question keeps parallel tests off each other's aggregate; a collision is
// possible but rare, move to a per-test question pool if these ever flake.
test.describe('POST /quiz/check: correct-answer share', () => {
  /**
   * A random question nobody has answered before, after one correct answer of each voter; `counts`
   * = what each voter's answer returned.
   */
  async function seededQuestion(
    api: ApiClient,
    catalog: Catalog,
    voters: string[],
  ): Promise<{ questionId: string; correctIndex: number; counts: (number | undefined)[] }> {
    for (let attempt = 0; attempt < 10; attempt++) {
      const questionId =
        catalog.questions[Math.floor(Math.random() * catalog.questions.length)]!.id;
      const correctIndex = await api.correctIndex(questionId);
      const counts: (number | undefined)[] = [];
      for (const token of voters) {
        counts.push((await api.checkAnswer(questionId, correctIndex, token)).stat?.answered);
      }
      if (counts.at(-1) === QUESTION_STAT_MIN) return { questionId, correctIndex, counts };
    }
    throw new Error('No untouched question in 10 tries: npm run stack:reset');
  }

  test(
    'the share appears with the fifth person who answers',
    { tag: ['@REQ-QUIZ-09'] },
    async ({ api, catalog, voters }) => {
      const { questionId, counts } = await seededQuestion(api, catalog, voters);
      expect(counts.slice(0, -1)).toEqual(voters.slice(1).map(() => undefined));
      const { stat } = await api.checkAnswer(questionId, null);
      expect(stat).toEqual({ answered: QUESTION_STAT_MIN, pct: 100 });
    },
  );

  test(
    "a guest's first answer counts, a repeat and a skip do not",
    { tag: ['@REQ-QUIZ-09'] },
    async ({ api, catalog, voters }) => {
      const { questionId, correctIndex } = await seededQuestion(api, catalog, voters);
      const skip = await api.checkAnswer(questionId, null, undefined, true);
      expect(skip.stat!.answered).toBe(QUESTION_STAT_MIN);
      const first = await api.checkAnswer(questionId, correctIndex, undefined, true);
      expect(first.stat!.answered).toBe(QUESTION_STAT_MIN + 1);
      const repeat = await api.checkAnswer(questionId, correctIndex, undefined, true);
      expect(repeat.stat!.answered).toBe(QUESTION_STAT_MIN + 1);
    },
  );

  test(
    "a signed-in user's answer counts once, whatever the client sends as first",
    { tag: ['@REQ-QUIZ-09'] },
    async ({ api, catalog, user, voters }) => {
      const { questionId, correctIndex } = await seededQuestion(api, catalog, voters);
      const first = await api.checkAnswer(questionId, correctIndex, user.token, false);
      expect(first.stat!.answered).toBe(QUESTION_STAT_MIN + 1);
      const again = await api.checkAnswer(questionId, correctIndex, user.token, true);
      expect(again.stat!.answered).toBe(QUESTION_STAT_MIN + 1);
    },
  );
});
