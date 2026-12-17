import { randomUUID } from 'node:crypto';
import { expect, test } from '../../src/fixtures';
import { expectError } from '../../src/api/client';

test.describe('PUT /quiz/ratings/:questionId', () => {
  test(
    'one vote per rater: a new one replaces it, null withdraws it',
    { tag: ['@REQ-QUIZ-18'] },
    async ({ api, catalog, user, adminToken }) => {
      // No other test votes on the end of the bank, and parallel repeats get a question each, so
      // the counts are this test's own.
      const questionId = catalog.questions.at(-1 - test.info().parallelIndex)!.id;
      const votes = async () => {
        const { items } = await api.adminQuestionRatings(adminToken);
        return items.filter((item) => item.questionId === questionId);
      };
      const account = { token: user.token };
      const guest = { raterId: randomUUID() };
      expect(await votes()).toEqual([]);

      try {
        expect(await api.rateQuestion(questionId, 'up', account)).toEqual({
          questionId,
          value: 'up',
        });
        await api.rateQuestion(questionId, 'up', guest);
        expect(await votes()).toEqual([{ questionId, up: 2, down: 0, guestUp: 1, guestDown: 0 }]);

        await api.rateQuestion(questionId, 'down', guest);
        expect(await votes()).toEqual([{ questionId, up: 1, down: 1, guestUp: 0, guestDown: 1 }]);

        expect(await api.rateQuestion(questionId, null, account)).toEqual({
          questionId,
          value: null,
        });
        expect(await votes()).toEqual([{ questionId, up: 0, down: 1, guestUp: 0, guestDown: 1 }]);
      } finally {
        await api.rateQuestion(questionId, null, guest);
      }
      expect(await votes()).toEqual([]);
    },
  );

  const raterId = randomUUID();
  const rejected = [
    ['a guest without a raterId', { value: 'up' }],
    ['a raterId that is not a UUID', { value: 'up', raterId: 'x' }],
    ['an unknown vote', { value: 'meh', raterId }],
  ] as const;
  for (const [name, data] of rejected) {
    test(`${name} is 400 bad_request`, { tag: ['@REQ-QUIZ-18'] }, async ({ api, catalog }) => {
      const res = await api.raw.put(`quiz/ratings/${catalog.questions[0]!.id}`, { data });
      await expectError(res, 400, 'bad_request');
    });
  }

  test('an unknown question is 404', { tag: ['@REQ-QUIZ-18'] }, async ({ api }) => {
    const res = await api.raw.put('quiz/ratings/no-such-question', {
      data: { value: 'up', raterId },
    });
    await expectError(res, 404, 'not_found');
  });
});
