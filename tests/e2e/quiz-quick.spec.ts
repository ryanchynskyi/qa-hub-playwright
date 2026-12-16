// spec: specs/phase2-resume.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { onlyJunior } from '../../src/helpers/network';
import { readSavedRun } from '../../src/helpers/quiz-run';

test.describe('FB-09 (QS-001 only): quick run', () => {
  test(
    'QF-1 ?quick=1 starts a 10-question junior run at once',
    { tag: ['@REQ-FB-09'] },
    async ({ page, quiz, api }) => {
      // 1. Guest opens the section with ?quick=1: a run is on screen without the setup screen
      await quiz.gotoQuick('tsfix');
      await expect(quiz.question).toBeVisible();
      await expect(quiz.start).toHaveCount(0);
      await expect(quiz.progress).toHaveAttribute('data-value', '1');
      await expect(quiz.progress).toHaveAttribute('data-total', '10');
      await expect(page).toHaveURL(/\/quiz\/tsfix$/);

      // 2. Map the ids of the saved run to their levels
      await expect.poll(async () => (await readSavedRun(page, 'tsfix'))?.ids.length).toBe(10);
      const levels = new Map((await api.questions('tsfix')).map((q) => [q.id, q.level]));
      const ids = (await readSavedRun(page, 'tsfix'))!.ids;
      expect(ids.map((id) => levels.get(id))).toEqual(Array(10).fill('junior'));
    },
  );

  test(
    'QF-2 with fewer than 10 junior questions they come first and other levels fill the run',
    { tag: ['@REQ-FB-09'] },
    async ({ page, quiz }) => {
      // 1. Guest, with only 3 junior questions in the section, opens it with ?quick=1
      const juniors = await onlyJunior(page, 'tsfix', 3);
      await quiz.gotoQuick('tsfix');
      await expect(quiz.progress).toHaveAttribute('data-total', '10');

      // 2. Read the saved run: the 3 junior questions first, then other levels
      await expect.poll(async () => (await readSavedRun(page, 'tsfix'))?.ids.length).toBe(10);
      const ids = (await readSavedRun(page, 'tsfix'))!.ids;
      expect(juniors()).toHaveLength(3);
      expect(ids.slice(0, 3).sort()).toEqual(juniors().sort());
      expect(ids.slice(3).filter((id) => juniors().includes(id))).toEqual([]);
    },
  );

  test(
    'QF-3 ?quick=1 does not replace a run already going in the section',
    { tag: ['@REQ-FB-09'] },
    async ({ page, quiz, api }) => {
      // 1. Guest starts a quick run, answers one question and goes to the second
      await quiz.gotoQuick('tsfix');
      await quiz.answerSeries(api, [true]);
      await quiz.goNext();
      await expect(quiz.progress).toHaveAttribute('data-value', '2');
      const second = await quiz.currentQuestionId();
      const { ids } = (await readSavedRun(page, 'tsfix'))!;

      // 2. Open ?quick=1 again inside the app, without a reload
      await quiz.openQuickInApp('tsfix');
      await expect(quiz.question).toHaveAttribute('data-key', second);
      await expect(quiz.progress).toHaveAttribute('data-value', '2');
      expect((await readSavedRun(page, 'tsfix'))?.ids).toEqual(ids);
    },
  );

  test(
    "QF-4 a newcomer's home has no quick start entry",
    { tag: ['@REQ-FB-09'] },
    async ({ dashboard }) => {
      // 1. Guest with no progress and no focus opens the home
      await dashboard.goto();
      await expect(dashboard.start).toBeVisible();
      await expect(dashboard.cta).toBeVisible();
      await expect(dashboard.ctaGo).toHaveAttribute('href', '/quiz?pick=1');
      await expect(dashboard.quickLinks).toHaveCount(0);
    },
  );
});
