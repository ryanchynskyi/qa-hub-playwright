// spec: specs/phase3-stats.md (API tests)
import { expect, test } from '../../src/fixtures';
import { importResults } from '../../src/helpers/stats';

test.describe('PROG-01 Levels on the server', () => {
  test(
    '95 XP are still level 1, the XP that makes 100 is level 2',
    { tag: ['@REQ-PROG-01'] },
    async ({ api, user, catalog }) => {
      const junior = catalog.questions.filter((q) => q.level === 'junior').map((q) => q.id);
      const give = (ids: string[]) =>
        api.importProgress(user.token, {
          source: 'guest',
          questions: Object.fromEntries(ids.map((id) => [id, { lastResult: 1 as const }])),
          cards: {},
          articlesRead: {},
          attempts: {},
        });

      // 1. 19 first correct junior answers, 5 XP each
      const first = await give(junior.slice(0, 19));
      expect(first.xpGained).toBe(95);
      expect(first.levelUp).toBeNull();

      // 2. One more reaches 100
      const second = await give(junior.slice(19, 20));
      expect(second.xpGained).toBe(5);
      expect(second.levelUp).toEqual({ from: 1, to: 2 });
      expect((await api.progress(user.token)).stats.totalXp).toBe(100);
    },
  );
});

test.describe('PROG-06 XP bookkeeping on the server', () => {
  test(
    'answers, a rating and an article each add XP, and the total is the sum of the grants',
    { tag: ['@REQ-PROG-06'] },
    async ({ api, user, catalog }) => {
      const total = async () => (await api.progress(user.token)).stats.totalXp;
      const { id, level } = catalog.questions[0]!;
      const card = catalog.recallCards[0]!;
      const chapter = catalog.chapters.find((c) => c.articleCount > 0)!;
      await importResults(api, user.token, { [catalog.questions[1]!.id]: 1 });

      // 1. A first correct answer: its XP and the first day of the streak
      const imported = await total();
      await api.checkAnswer(id, await api.correctIndex(id), user.token);
      const answered = await total();
      expect(answered - imported).toBe({ junior: 5, middle: 10, senior: 15 }[level] + 10);

      // 2. A recall rating
      await api.rateCard(user.token, card.id, 5);
      const rated = await total();
      expect(rated).toBeGreaterThan(answered);

      // 3. A first article read
      const { articles } = await api.chapter(chapter.id);
      await api.readArticle(user.token, articles[0]!.id);
      const { stats, xpLog } = await api.progress(user.token);
      expect(stats.totalXp).toBeGreaterThan(rated);

      // 4. Nothing is granted outside the log
      expect(xpLog.reduce((sum, grant) => sum + grant.amount, 0)).toBe(stats.totalXp);
    },
  );
});
