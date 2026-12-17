// spec: specs/phase3-quiz-setup.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { breakApi, recordApiRequests, recordUrls } from '../../src/helpers/network';
import { recordAnswer } from '../../src/helpers/quiz-setup';

test.describe('QUIZ-18: vote after the verdict', () => {
  test(
    'no thumbs before the verdict, thumbs after it',
    { tag: ['@REQ-QUIZ-18'] },
    async ({ quiz, catalog }) => {
      // 1. Guest starts a run: no thumbs yet
      await quiz.goto(catalog.sections[0]!.id);
      await quiz.start.click();
      await expect(quiz.question).toBeVisible();
      await expect(quiz.skip).toBeVisible();
      await expect(quiz.options.first()).toBeVisible();
      await expect(quiz.optionsInState('idle')).toHaveCount(await quiz.options.count());
      await expect(quiz.rating).toHaveCount(0);

      // 2. Skip: the thumbs appear, none chosen
      await quiz.skipQuestion();
      await expect(quiz.rating).toBeVisible();
      await expect(quiz.rating).toHaveAttribute('data-state', 'none');
      await expect(quiz.rateUp).toHaveAttribute('data-state', 'off');
      await expect(quiz.rateDown).toHaveAttribute('data-state', 'off');
      await expect(quiz.rateDown).toBeEnabled();
    },
  );

  test(
    'a click sets the vote, a click on the active thumb withdraws it',
    { tag: ['@REQ-QUIZ-18'] },
    async ({ page, quiz, catalog, user, signIn }) => {
      // 1. Fresh user skips a question
      await signIn(user);
      await quiz.goto(catalog.sections[0]!.id);
      await quiz.start.click();
      await expect(quiz.question).toBeVisible();
      const votes = recordApiRequests(page, `quiz/ratings/${await quiz.currentQuestionId()}`);
      await quiz.skipQuestion();
      await expect(quiz.rateUp).toBeVisible();
      await expect(quiz.rateUp).toBeEnabled();

      // 2. Thumb up
      await quiz.rateUp.click();
      await expect(quiz.rating).toHaveAttribute('data-state', 'up');
      await expect(quiz.rateUp).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(() => votes.map((v) => v.body)).toEqual([{ value: 'up' }]);
      await expect(quiz.rateUp).toBeEnabled();

      // 3. Thumb up again withdraws the vote
      await quiz.rateUp.click();
      await expect.poll(() => votes.map((v) => v.body)).toEqual([{ value: 'up' }, { value: null }]);
      // The thumb shows the click at once; only the enabled one shows what the server kept.
      await expect(quiz.rateUp).toBeEnabled();
      await expect(quiz.rating).toHaveAttribute('data-state', 'none');
      await expect(quiz.rateUp).toHaveAttribute('aria-pressed', 'false');
      await expect(quiz.ratingError).toHaveCount(0);
    },
  );

  test(
    "an account's vote survives a reload",
    { tag: ['@REQ-QUIZ-18'] },
    async ({ quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user with one weak question, run through the weak preset
      const sectionId = catalog.sections[0]!.id;
      const questionId = (await api.questions(sectionId))[0]!.id;
      await recordAnswer(api, user.token, questionId, 'wrong');
      await signIn(user);
      await quiz.goto(sectionId);
      await quiz.startWeak.click();
      await quiz.start.click();
      await quiz.skipQuestion();
      await expect(quiz.question).toHaveAttribute('data-key', questionId);
      await expect(quiz.rating).toHaveAttribute('data-state', 'none');

      // 2. Thumb down
      await quiz.rateDown.click();
      await expect(quiz.rating).toHaveAttribute('data-state', 'down');
      await expect(quiz.rateDown).toBeEnabled();

      // 3. Reload and get the same question again
      await quiz.goto(sectionId);
      await quiz.startWeak.click();
      await quiz.start.click();
      await quiz.skipQuestion();
      await expect(quiz.question).toHaveAttribute('data-key', questionId);
      await expect(quiz.rating).toHaveAttribute('data-state', 'down');
    },
  );

  test(
    "a guest's vote survives a reload",
    { tag: ['@REQ-QUIZ-18'] },
    async ({ page, quiz, catalog }) => {
      // 1. Guest skips a question (the only weak one now) and votes down
      const sectionId = catalog.sections[0]!.id;
      await quiz.goto(sectionId);
      await quiz.start.click();
      await expect(quiz.question).toBeVisible();
      const questionId = await quiz.currentQuestionId();
      const votes = recordApiRequests(page, `quiz/ratings/${questionId}`);
      await quiz.skipQuestion();
      await quiz.rateDown.click();
      await expect(quiz.rating).toHaveAttribute('data-state', 'down');
      await expect(quiz.rateDown).toBeEnabled();

      // 2. Reload and get the same question through the weak preset
      await quiz.goto(sectionId);
      await expect(quiz.startWeak).toHaveAttribute('data-value', '1');
      await quiz.startWeak.click();
      await quiz.start.click();
      await quiz.skipQuestion();
      await expect(quiz.question).toHaveAttribute('data-key', questionId);
      await expect(quiz.rating).toHaveAttribute('data-state', 'down');

      // 3. Withdraw, which also removes the row from the shared database
      await quiz.rateDown.click();
      await expect.poll(() => votes.length).toBe(2);
      await expect(quiz.rateDown).toBeEnabled();
      await expect(quiz.rating).toHaveAttribute('data-state', 'none');
      await expect(quiz.ratingError).toHaveCount(0);
      // The same guest both times: another id would leave the first vote on the server.
      const { raterId } = votes[0]!.body as { raterId: string };
      expect(raterId).toBeTruthy();
      expect(votes.map((v) => v.body)).toEqual([
        { value: 'down', raterId },
        { value: null, raterId },
      ]);
    },
  );

  test(
    'a failed save rolls the thumb back and shows the error',
    { tag: ['@REQ-QUIZ-18'] },
    async ({ page, quiz, catalog, user, signIn }) => {
      // 1. Fresh user votes up
      await signIn(user);
      await quiz.goto(catalog.sections[0]!.id);
      await quiz.start.click();
      await quiz.skipQuestion();
      await quiz.rateUp.click();
      await expect(quiz.rating).toHaveAttribute('data-state', 'up');
      await expect(quiz.rateUp).toBeEnabled();
      await expect(quiz.ratingError).toHaveCount(0);

      // 2. The next save fails: the previous vote comes back with an error
      await breakApi(page, 'quiz/ratings/*', 500);
      const votes = recordUrls(page, 'quiz/ratings/');
      await quiz.rateDown.click();
      await expect.poll(() => votes.length).toBe(1);
      await expect(quiz.ratingError).toBeVisible();
      await expect(quiz.ratingError).toHaveAttribute('role', 'alert');
      await expect(quiz.rating).toHaveAttribute('data-state', 'up');
      await expect(quiz.rateDown).toHaveAttribute('data-state', 'off');
      await expect(quiz.rateDown).toBeEnabled();
    },
  );
});
