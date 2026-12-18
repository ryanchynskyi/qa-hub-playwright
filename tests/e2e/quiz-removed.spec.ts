// spec: specs/phase3-landing.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { chapterOf } from '../../src/helpers/course';
import { numberValue } from '../../src/helpers/locators';
import { breakApi, recordApiRequests } from '../../src/helpers/network';

test.describe('QUIZ-20 Question removed during a run', () => {
  test(
    'a removed question is dropped and the run goes on without a verdict',
    { tag: ['@REQ-QUIZ-20'] },
    async ({ page, quiz, shell, api, catalog }) => {
      // 1. A quick run of a section as a returning guest
      await quiz.gotoQuick(catalog.sections[0]!.id);
      const removedId = await quiz.currentQuestionId();
      await expect(quiz.progress).toHaveAttribute('data-value', '1');
      const total = await numberValue(quiz.progress, 'data-total');

      // 2. The server no longer knows the question: click the first option
      const restore = await breakApi(page, 'quiz/check', 404);
      await quiz.optionAt(1).click();
      await expect(quiz.removed).toBeVisible();
      await expect(quiz.progress).toHaveAttribute('data-value', '1');
      await expect(quiz.progress).toHaveAttribute('data-total', String(total - 1));
      await expect(quiz.question).not.toHaveAttribute('data-key', removedId);
      await expect(quiz.verdict).toHaveCount(0);
      await expect(quiz.xpGain).toHaveCount(0);
      await expect(quiz.error).toHaveCount(0);
      expect(await shell.totalXp()).toBe(0);

      // 3. The run is usable: answer the next question correctly
      await restore();
      await quiz.answerCorrectly(api);
      await expect(quiz.removed).toHaveCount(0);
      await expect.poll(() => shell.totalXp()).toBeGreaterThan(0);
    },
  );

  test(
    'a removed last question ends the run without it',
    { tag: ['@REQ-QUIZ-20'] },
    async ({ page, quiz, user, signIn, catalog }) => {
      // 1. Signed in, a run of 10: skip nine questions and stay on the tenth
      await signIn(user);
      await quiz.goto(catalog.sections[0]!.id);
      await quiz.startRun('10');
      const sent = recordApiRequests(page, 'me/quiz/finish');
      for (let i = 0; i < 9; i++) {
        await quiz.skipQuestion();
        await quiz.goNext();
      }
      await expect(quiz.progress).toHaveAttribute('data-value', '10');
      await expect(quiz.progress).toHaveAttribute('data-total', '10');
      const removedId = await quiz.currentQuestionId();

      // 2. The last question is gone: click the first option
      const restore = await breakApi(page, 'quiz/check', 404);
      await quiz.optionAt(1).click();
      await expect(quiz.results).toBeVisible();
      await restore();
      await expect(quiz.resultTotal).toHaveAttribute('data-value', '9');
      await expect.poll(() => sent.length).toBe(1);
      const { questionIds } = sent[0]!.body as { questionIds: string[] };
      expect(questionIds).toHaveLength(9);
      expect(questionIds).not.toContain(removedId);
    },
  );

  test(
    'a course step drops a removed question too',
    { tag: ['@REQ-QUIZ-20'] },
    async ({ page, quiz, courseStep, course, user, signIn }) => {
      // 1. The Тест step of a course chapter, signed in
      await signIn(user);
      await courseStep.gotoStep(chapterOf(course, 'full').id, 'test');
      await expect(courseStep.test).toBeVisible();
      await expect(courseStep.counter).toHaveAttribute('data-value', '1');
      const total = await numberValue(courseStep.counter, 'data-total');
      const removedId = await quiz.currentQuestionId();

      // 2. The server no longer knows the question: click the first option
      await breakApi(page, 'quiz/check', 404);
      await quiz.optionAt(1).click();
      await expect(quiz.removed).toBeVisible();
      await expect(courseStep.counter).toHaveAttribute('data-value', '1');
      await expect(courseStep.counter).toHaveAttribute('data-total', String(total - 1));
      await expect(quiz.question).not.toHaveAttribute('data-key', removedId);
      await expect(quiz.verdict).toHaveCount(0);
      await expect(quiz.xpGain).toHaveCount(0);
    },
  );
});
