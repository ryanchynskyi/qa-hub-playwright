// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { attrs } from '../../src/helpers/locators';
import { importRuns } from '../../src/helpers/runs';
import { importResults, quizChapters, results } from '../../src/helpers/stats';

test.describe('PROG-08 Unchecked topics and weak chapters', () => {
  test(
    'topics without answers fold into one row that opens them all',
    { tag: ['@REQ-PROG-08'] },
    async ({ api, catalog, user, signIn, stats }) => {
      // 1. Account with a run in sql only: one row, the rest folded
      await importRuns(api, user.token, [{ sectionId: 'sql', daysAgo: 1, n: 10, y: 5 }]);
      await signIn(user);
      await stats.goto('topics');
      const unchecked = catalog.topics.map((t) => t.id).filter((id) => id !== 'sql');
      await expect(stats.notChecked).toBeVisible();
      await expect(stats.notChecked).toHaveAttribute('data-value', String(unchecked.length));
      await expect(stats.notChecked).toHaveAttribute('data-state', 'closed');
      await expect(stats.topic('sql')).toBeVisible();
      await expect(stats.topicRows).toHaveCount(1);

      // 2. The row opens every other topic
      await stats.notChecked.click();
      await expect(stats.notChecked).toHaveAttribute('data-state', 'open');
      await expect
        .poll(async () => (await attrs(stats.topicRows, 'data-key')).sort())
        .toEqual(['sql', ...unchecked].sort());
      for (const id of unchecked) {
        await expect(stats.topic(id)).toHaveAttribute('data-state', 'unchecked');
        await expect(stats.topic(id)).toHaveAttribute('data-value', '');
        await expect(stats.topic(id)).toHaveAttribute('data-badge', 'none');
      }
    },
  );

  test(
    'weak chapters, weakest first, and their picker (XP-010)',
    { tag: ['@REQ-PROG-08'] },
    async ({ page, api, catalog, user, signIn, stats, quiz }) => {
      // 1. Account with results in six chapters: D is at 70 %, E has one answer and a badly rated
      // card, so it has a score but too few answers for the quiz
      const cardOf = (chapterId: string) =>
        catalog.recallCards.find((card) => card.chapterId === chapterId)?.id;
      const chapters = quizChapters(catalog, 10);
      const [a, b, f, c, d] = chapters;
      const e = chapters.slice(5).find((chapter) => cardOf(chapter.chapterId));
      await importResults(api, user.token, {
        ...results(a!.questionIds, 0, 2),
        ...results(b!.questionIds, 1, 2),
        ...results(f!.questionIds, 1, 1),
        ...results(c!.questionIds, 2, 1),
        ...results(d!.questionIds, 7, 3),
        ...results(e!.questionIds, 0, 1),
      });
      await api.rateCard(user.token, cardOf(e!.chapterId)!, 1);
      await signIn(user);
      await stats.goto();
      await expect(stats.root).toHaveAttribute('data-state', 'user');
      await expect(stats.weak).toHaveAttribute('data-state', 'weak');
      await expect(stats.weak).toHaveAttribute('data-value', '4');
      for (const chapter of [a!, b!, f!]) {
        await expect(stats.weak).toContainText(chapter.title);
      }
      await expect(stats.weak).not.toContainText(c!.title);

      // 2. The picker lists all four, weakest first
      await expect(stats.weakStart).toBeVisible();
      await stats.weakStart.click();
      await expect(stats.weakPicker).toBeVisible();
      await expect
        .poll(() => attrs(stats.weakOptions, 'data-key'))
        .toEqual([a!, b!, f!, c!].map((chapter) => chapter.chapterId));
      await expect
        .poll(() => attrs(stats.weakOptions, 'data-value'))
        .toEqual(['0', '33', '50', '67']);

      // 3. An option leads to the quiz of its chapter
      await expect(stats.weakOption(b!.chapterId)).toBeVisible();
      await stats.weakOption(b!.chapterId).click();
      await expect(page).toHaveURL(new RegExp(`/quiz/${b!.sectionId}\\?ch=${b!.chapterId}$`));
      await expect(quiz.start).toBeVisible();
    },
  );
});
