import { expect, test } from '../../src/fixtures';
import { expectError } from '../../src/api/client';
import { recordAnswer } from '../../src/helpers/quiz-setup';

test.describe('POST /me/sections/:id/reset', () => {
  test(
    'clears the answers and the runs of that section only',
    { tag: ['@REQ-QUIZ-16'] },
    async ({ api, catalog, user }) => {
      const [wiped, kept] = catalog.sections.slice(0, 2).map((section) => ({
        sectionId: section.id,
        ids: catalog.questions.filter((q) => q.sectionId === section.id).map((q) => q.id),
      }));
      for (const { sectionId, ids } of [wiped!, kept!]) {
        await recordAnswer(api, user.token, ids[0]!, 'correct');
        await recordAnswer(api, user.token, ids[1]!, 'wrong');
        await api.finishQuiz(user.token, sectionId, ids.slice(0, 2));
      }
      const before = await api.progress(user.token);
      expect(Object.keys(before.questions)).toHaveLength(4);
      expect(before.attempts[wiped!.sectionId]).toHaveLength(1);

      await api.resetSection(user.token, wiped!.sectionId);

      const after = await api.progress(user.token);
      const keptIds = kept!.ids.slice(0, 2);
      expect(Object.keys(after.questions).sort()).toEqual([...keptIds].sort());
      for (const id of keptIds) expect(after.questions[id]).toEqual(before.questions[id]);
      expect(after.attempts[wiped!.sectionId]).toBeUndefined();
      expect(after.attempts[kept!.sectionId]).toEqual(before.attempts[kept!.sectionId]);
    },
  );

  test(
    'keeps the XP, and the same correct answer does not earn it again',
    { tag: ['@REQ-QUIZ-16'] },
    async ({ api, catalog, user }) => {
      const { id, sectionId } = catalog.questions[0]!;
      await recordAnswer(api, user.token, id, 'correct');
      const { stats, xpLog } = await api.progress(user.token);
      expect(xpLog).toContainEqual(
        expect.objectContaining({ reason: 'answer_first_correct', refId: id }),
      );

      await api.resetSection(user.token, sectionId);
      const wiped = await api.progress(user.token);
      expect(wiped.questions[id]).toBeUndefined();
      expect(wiped.stats.totalXp).toBe(stats.totalXp);

      await recordAnswer(api, user.token, id, 'correct');
      const again = await api.progress(user.token);
      expect(again.questions[id]).toMatchObject({ lastResult: 1 });
      expect(again.stats.totalXp).toBe(stats.totalXp);
      // Grants of one answer share a timestamp, so their order in the log is not fixed.
      expect(again.xpLog).toHaveLength(xpLog.length);
      expect(again.xpLog).toEqual(expect.arrayContaining(xpLog));
    },
  );

  test('a guest gets 401', { tag: ['@REQ-QUIZ-16'] }, async ({ api, catalog }) => {
    const res = await api.raw.post(`me/sections/${catalog.sections[0]!.id}/reset`);
    await expectError(res, 401, 'unauthorized');
  });
});
