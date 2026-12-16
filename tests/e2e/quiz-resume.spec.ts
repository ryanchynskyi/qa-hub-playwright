// spec: specs/phase2-resume.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import type { ApiClient } from '../../src/api/client';
import { readSavedRun, writeSavedRun } from '../../src/helpers/quiz-run';

const HOUR = 60 * 60_000;
const MINUTE = 60_000;

async function twoIds(api: ApiClient): Promise<[string, string]> {
  const questions = await api.questions('sql');
  return [questions[0]!.id, questions[1]!.id];
}

test.describe('QUIZ-22: reload in the middle of a test', () => {
  test.beforeEach(async ({ quiz }) => {
    await quiz.goto('sql');
  });

  test(
    'QR-1 Продовжити тест resumes at the first unanswered question',
    { tag: ['@REQ-QUIZ-22'] },
    async ({ page, quiz, api }) => {
      // 1. Guest: start a run of 10, answer wrong and correct, go to the third question
      await quiz.startRun('10');
      await quiz.answerSeries(api, [false, true]);
      await quiz.goNext();
      const third = await quiz.currentQuestionId();
      await expect(quiz.progress).toHaveAttribute('data-value', '3');
      await expect(quiz.progress).toHaveAttribute('data-total', '10');

      // 2. Reload the page
      await page.reload();
      await expect(quiz.resume).toBeVisible();
      await expect(quiz.resume).toHaveAttribute('data-value', '2');
      await expect(quiz.resume).toHaveAttribute('data-total', '10');
      await expect(quiz.question).toBeHidden();

      // 3. Click resumeContinue
      await quiz.resumeContinue.click();
      await expect(quiz.question).toHaveAttribute('data-key', third);
      await expect(quiz.progress).toHaveAttribute('data-value', '3');
      await expect(quiz.progress).toHaveAttribute('data-total', '10');
      await expect(quiz.counts).toHaveAttribute('data-correct', '1');
      await expect(quiz.counts).toHaveAttribute('data-wrong', '1');
    },
  );

  test(
    'QR-2 Почати заново drops the saved run',
    { tag: ['@REQ-QUIZ-22'] },
    async ({ page, quiz, api }) => {
      // 1. Guest: start a run of 10, answer one question, reload
      await quiz.startRun('10');
      await quiz.answerSeries(api, [true]);
      await page.reload();
      await expect(quiz.resume).toBeVisible();
      await expect(quiz.resume).toHaveAttribute('data-value', '1');

      // 2. Click resumeDiscard
      await quiz.resumeDiscard.click();
      await expect(quiz.start).toBeVisible();
      await expect(quiz.resume).toHaveCount(0);

      // 3. Reload: the offer does not come back
      await page.reload();
      await expect(quiz.start).toBeVisible();
      await expect(quiz.resume).toHaveCount(0);
      expect(await readSavedRun(page, 'sql')).toBeNull();
    },
  );

  test(
    'QR-3 a run with no answered question is not offered',
    { tag: ['@REQ-QUIZ-22'] },
    async ({ page, quiz }) => {
      // 1. Guest: start a run of 10; the run is stored, so the absence below is not vacuous
      await quiz.startRun('10');
      await expect
        .poll(async () => {
          const run = await readSavedRun(page, 'sql');
          return [run?.ids.length, run?.res];
        })
        .toEqual([10, {}]);

      // 2. Reload the page
      await page.reload();
      await expect(quiz.start).toBeVisible();
      await expect(quiz.resume).toHaveCount(0);
    },
  );

  test(
    'QR-4 a run answered to the end but not closed continues into the results',
    { tag: ['@REQ-QUIZ-22'] },
    async ({ page, quiz, api }) => {
      // 1. Guest: save a run of two questions, both answered, and reload
      const [id1, id2] = await twoIds(api);
      await writeSavedRun(page, 'sql', {
        ids: [id1, id2],
        res: { [id1]: 'y', [id2]: 'n' },
        ageMs: 0,
      });
      await page.reload();
      await expect(quiz.resume).toBeVisible();
      await expect(quiz.resume).toHaveAttribute('data-value', '2');
      await expect(quiz.resume).toHaveAttribute('data-total', '2');

      // 2. Click resumeContinue
      await quiz.resumeContinue.click();
      await expect(quiz.results).toBeVisible();
      await expect(quiz.question).toHaveCount(0);
      await expect.poll(() => readSavedRun(page, 'sql')).toBeNull();
    },
  );

  test(
    'QR-5 a finished run is not offered',
    { tag: ['@REQ-QUIZ-22'] },
    async ({ page, quiz, api }) => {
      // 1. Guest: start a run of 10 and answer all of them; the run is still saved before the last «next»
      await quiz.startRun('10');
      await quiz.answerSeries(api, Array<boolean>(10).fill(true));
      await expect
        .poll(async () => Object.keys((await readSavedRun(page, 'sql'))?.res ?? {}).length)
        .toBe(10);

      // 2. Go on to the results, then reload
      await quiz.goNext();
      await expect(quiz.results).toBeVisible();
      await page.reload();
      await expect(quiz.start).toBeVisible();
      await expect(quiz.resume).toHaveCount(0);
    },
  );

  test(
    'QR-6 a run stopped with Завершити is not offered',
    { tag: ['@REQ-QUIZ-22'] },
    async ({ page, quiz, api }) => {
      // 1. Guest: start a run of 10 and answer one question
      await quiz.startRun('10');
      await quiz.answerSeries(api, [true]);
      await expect.poll(() => readSavedRun(page, 'sql')).not.toBeNull();

      // 2. Stop the run with quiz-finish
      await quiz.finishRun();
      await expect(quiz.results).toBeVisible();

      // 3. Reload the page
      await page.reload();
      await expect(quiz.start).toBeVisible();
      await expect(quiz.resume).toHaveCount(0);
    },
  );

  test(
    'QR-7 a run older than 6 h is not offered, a younger one is',
    { tag: ['@REQ-QUIZ-22'] },
    async ({ page, quiz, api }) => {
      const [id1, id2] = await twoIds(api);
      const run = { ids: [id1, id2], res: { [id1]: 'y' as const } };

      // 1. Guest: save a run started 6 h - 5 min ago and reload (control)
      await writeSavedRun(page, 'sql', { ...run, ageMs: 6 * HOUR - 5 * MINUTE });
      await page.reload();
      await expect(quiz.resume).toBeVisible();
      await expect(quiz.resume).toHaveAttribute('data-value', '1');
      await expect(quiz.resume).toHaveAttribute('data-total', '2');

      // 2. Save the same run as started 6 h + 1 min ago and reload
      await writeSavedRun(page, 'sql', { ...run, ageMs: 6 * HOUR + MINUTE });
      await page.reload();
      await expect(quiz.start).toBeVisible();
      await expect(quiz.resume).toHaveCount(0);
    },
  );
});
