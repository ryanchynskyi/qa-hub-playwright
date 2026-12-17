// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { localDate } from '../../src/helpers/data';
import { numberValue } from '../../src/helpers/locators';
import { markLoad } from '../../src/helpers/reload';
import { importRuns } from '../../src/helpers/runs';
import { importResults, results } from '../../src/helpers/stats';

test.describe('PROG-06 Dashboard tiles and header follow activity', () => {
  test(
    'accuracy and practice days follow a finished run without a reload',
    { tag: ['@REQ-PROG-06'] },
    async ({ page, api, user, signIn, dashboard, shell, quiz }) => {
      // 1. Account with yesterday's run of 5 out of 10
      await importRuns(api, user.token, [{ sectionId: 'sql', daysAgo: 1, n: 10, y: 5 }]);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.accuracy).toHaveAttribute('data-value', '50');
      await expect(dashboard.practiceDays).toHaveAttribute('data-value', '1');
      const sameLoad = await markLoad(page);

      // 2. In the app: one correct answer in sql, finish the run
      await shell.open('quiz');
      await quiz.section('sql').click();
      await quiz.startRun();
      await quiz.answerCorrectly(api);
      await quiz.finishRun();

      // 3. Leave the quiz: 6 of 11 over two days
      await expect(quiz.exit).toBeVisible();
      await quiz.exit.click();
      await expect(dashboard.accuracy).toHaveAttribute('data-value', '55');
      await expect(dashboard.practiceDays).toHaveAttribute('data-value', '2');
      expect(await sameLoad()).toBe(true);
    },
  );

  test(
    'header XP and level follow an answer and equal the sum of the grants shown (XP-001)',
    { tag: ['@REQ-PROG-06'] },
    async ({ api, catalog, user, signIn, quiz, shell, stats }) => {
      // 1. Account with 95 XP from 19 junior answers outside sql
      const ids = catalog.questions
        .filter((q) => q.level === 'junior' && q.sectionId !== 'sql')
        .slice(0, 19)
        .map((q) => q.id);
      await importResults(api, user.token, results(ids, 19, 0));
      await signIn(user);
      await quiz.goto('sql');
      await quiz.startRun();
      await expect(shell.xpTotal).toHaveAttribute('data-value', '95');
      await expect(shell.level).toHaveAttribute('data-value', '1');

      // 2. Answer: the answer's XP and the streak bonus of 10
      await quiz.answerCorrectly(api);
      await expect(shell.toasts('xp')).toContainText('10');
      await expect(quiz.xpGain).toBeVisible();
      const total = 95 + (await numberValue(quiz.xpGain)) + 10;
      await expect(shell.xpTotal).toHaveAttribute('data-value', String(total));
      await expect(shell.level).toHaveAttribute('data-value', '2');
      await expect
        .poll(async () => {
          const { stats: saved, xpLog } = await api.progress(user.token);
          return [saved.totalXp, xpLog.reduce((sum, g) => sum + g.amount, 0)];
        })
        .toEqual([total, total]);
      await expect(shell.xpTotal).toHaveAttribute('data-value', String(total));

      // 3. /stats shows the same total, all of it earned today
      await quiz.exit.click();
      await shell.open('stats');
      await expect(stats.xp).toHaveAttribute('data-value', String(total));
      await expect(stats.weekDay(localDate())).toHaveAttribute('data-value', String(total));
    },
  );
});
