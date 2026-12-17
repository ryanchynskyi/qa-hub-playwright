// spec: specs/phase3-quiz-setup.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { importRuns, type PastRun } from '../../src/helpers/runs';

/** Runs 1..6 days ago with that many right answers of 10, so the score names the day. */
const sixRuns = (sectionId: string): PastRun[] =>
  [1, 2, 3, 4, 5, 6].map((daysAgo) => ({ sectionId, daysAgo, n: 10, y: daysAgo }));

test.describe('QUIZ-15: history of runs', () => {
  test(
    'desktop shows the newest three runs, newest first',
    { tag: ['@REQ-QUIZ-15'] },
    async ({ quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user with six imported runs
      const sectionId = catalog.sections[0]!.id;
      await importRuns(api, user.token, sixRuns(sectionId));

      // 2. Open the section
      await signIn(user);
      await quiz.goto(sectionId);
      await expect(quiz.attempts).toBeVisible();
      await expect.poll(() => quiz.attemptScores()).toEqual(['1/10', '2/10', '3/10']);
    },
  );

  test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, device: 'phone' });

    test(
      'phone shows four bars, oldest on the left',
      { tag: ['@REQ-QUIZ-15'] },
      async ({ quiz, api, catalog, user, signIn }) => {
        // 1. Fresh user with the same six imported runs
        const sectionId = catalog.sections[0]!.id;
        await importRuns(api, user.token, sixRuns(sectionId));

        // 2. Open the section
        await signIn(user);
        await quiz.goto(sectionId);
        await expect(quiz.attempts).toBeVisible();
        await expect.poll(() => quiz.attemptScores()).toEqual(['4/10', '3/10', '2/10', '1/10']);

        // 3. Open filters take the place of the history
        await quiz.openFilters();
        await expect(quiz.attempts).toHaveCount(0);
      },
    );
  });

  test(
    'the history belongs to its section',
    { tag: ['@REQ-QUIZ-15'] },
    async ({ quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user with one run in section S only
      const sectionId = catalog.sections[0]!.id;
      const otherId = catalog.sections[1]!.id;
      await importRuns(api, user.token, [{ sectionId, daysAgo: 1, n: 10, y: 1 }]);
      await signIn(user);
      await quiz.goto(sectionId);
      await expect.poll(() => quiz.attemptScores()).toEqual(['1/10']);

      // 2. Another section has no history
      await quiz.goto(otherId);
      await expect(quiz.attempts).toHaveCount(0);
    },
  );
});
