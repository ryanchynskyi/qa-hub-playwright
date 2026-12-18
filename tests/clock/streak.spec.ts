// spec: specs/phase3-stats.md (API tests)
import type { ApiClient } from '../../src/api/client';
import { day, noon } from '../../src/helpers/clock';
import { expect, test } from '../../src/fixtures';
import { recordAnswer } from '../../src/helpers/quiz-setup';

/** The streak of the account as the server keeps it, and the amounts of its streak grants. */
async function streakOf(api: ApiClient, token: string) {
  const { stats, xpLog } = await api.progress(token);
  const grants = xpLog.filter((g) => g.reason === 'streak');
  return {
    streak: stats.streak,
    longest: stats.longestStreak,
    bonuses: grants.map((g) => g.amount).sort((a, b) => a - b),
  };
}

test.describe("PROG-05 an account's streak follows its local days", () => {
  test(
    'it grows once a day by 10 XP more up to 70, and a missed day starts it again',
    { tag: ['@REQ-PROG-05'] },
    async ({ api, catalog, serverClock, user }) => {
      const ids = catalog.questions.map((q) => q.id);
      const answerOn = async (n: number) => {
        await serverClock(noon(n));
        const { accessToken: token } = await api.login(user);
        await api.checkAnswer(ids[n]!, await api.correctIndex(ids[n]!), token);
        return token;
      };

      // 1. Eight days in a row; the second answer of a day adds nothing
      let token = await answerOn(0);
      await api.checkAnswer(ids.at(-1)!, 0, token);
      expect(await streakOf(api, token)).toEqual({ streak: 1, longest: 1, bonuses: [10] });
      for (let n = 1; n < 8; n++) token = await answerOn(n);
      const eight = { longest: 8, bonuses: [10, 20, 30, 40, 50, 60, 70, 70] };
      expect(await streakOf(api, token)).toEqual({ streak: 8, ...eight });

      // 2. No answer on day 8, one on day 9
      token = await answerOn(9);
      expect(await streakOf(api, token)).toEqual({
        streak: 1,
        longest: 8,
        bonuses: [10, ...eight.bonuses],
      });
    },
  );

  test(
    'a skip and a finished run do not start the day, a wrong answer does',
    { tag: ['@REQ-PROG-05'] },
    async ({ api, catalog, serverClock, user }) => {
      await serverClock(noon(0));
      const { accessToken: token } = await api.login(user);
      const { id, sectionId } = catalog.questions[0]!;

      // 1. A run of one skipped question
      await api.checkAnswer(id, null, token);
      await api.finishQuiz(token, sectionId, [id]);
      expect(await streakOf(api, token)).toEqual({ streak: 0, longest: 0, bonuses: [] });

      // 2. A wrong answer
      await recordAnswer(api, token, id, 'wrong');
      expect(await streakOf(api, token)).toEqual({ streak: 1, longest: 1, bonuses: [10] });
      expect((await api.progress(token)).stats.lastActiveDate).toBe(day(0));
    },
  );
});
