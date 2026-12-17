// spec: specs/phase3-quiz-setup.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import type { Question } from '../../src/api/schemas';
import { savedRunIds } from '../../src/helpers/quiz-run';
import { findSection, recordAnswer, sortedIds } from '../../src/helpers/quiz-setup';

/** Past both counts of the setup screen (10, 20). */
const moreThanTwenty = (questions: Question[]): Question[] | undefined =>
  questions.length > 20 ? questions : undefined;

test.describe('QUIZ-04: presets', () => {
  test(
    'the weak preset runs exactly the questions last answered wrong or skipped',
    { tag: ['@REQ-QUIZ-04'] },
    async ({ page, quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user, section S. q1 correct, q2 wrong, q3 skipped; open the section
      const { sectionId, questions } = await findSection(api, catalog, moreThanTwenty);
      const [q1, q2, q3] = [questions[0]!, questions[1]!, questions[2]!];
      await recordAnswer(api, user.token, q1.id, 'correct');
      await recordAnswer(api, user.token, q2.id, 'wrong');
      await recordAnswer(api, user.token, q3.id, 'skipped');
      await signIn(user);
      await quiz.goto(sectionId);
      await expect(quiz.startWeak).toBeVisible();
      await expect(quiz.startWeak).toBeEnabled();
      await expect(quiz.startWeak).toHaveAttribute('data-value', '2');
      await expect(quiz.start).toHaveAttribute('data-value', '10');

      // 2. Click the weak preset
      await quiz.startWeak.click();
      await expect(quiz.startWeak).toHaveAttribute('data-state', 'on');
      await expect(quiz.start).toHaveAttribute('data-value', '2');

      // 3. Start: the run holds q2 and q3
      await quiz.start.click();
      await expect.poll(() => savedRunIds(page, sectionId)).toEqual(sortedIds([q2, q3]));
    },
  );

  test(
    'the new preset runs exactly the never-answered questions',
    { tag: ['@REQ-QUIZ-04'] },
    async ({ page, quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user, section S of N questions. q1 correct, q2 wrong, q3 skipped; open the section
      const { sectionId, questions } = await findSection(api, catalog, moreThanTwenty);
      await recordAnswer(api, user.token, questions[0]!.id, 'correct');
      await recordAnswer(api, user.token, questions[1]!.id, 'wrong');
      await recordAnswer(api, user.token, questions[2]!.id, 'skipped');
      const fresh = questions.slice(3);
      await signIn(user);
      await quiz.goto(sectionId);
      await expect(quiz.preset('new')).toBeVisible();
      await expect(quiz.preset('new')).toHaveAttribute('data-value', String(fresh.length));

      // 2. Click the new preset
      await quiz.preset('new').click();
      await expect(quiz.preset('new')).toHaveAttribute('data-state', 'on');
      await expect(quiz.start).toHaveAttribute('data-value', String(fresh.length));

      // 3. Start: the run holds every question but q1, q2, q3
      await quiz.start.click();
      await expect.poll(() => savedRunIds(page, sectionId)).toEqual(sortedIds(fresh));
    },
  );

  test(
    'the all preset runs the whole section, past the default count of 10',
    { tag: ['@REQ-QUIZ-04'] },
    async ({ page, quiz, api, catalog }) => {
      // 1. Guest, section S of N > 20 questions
      const { sectionId, questions } = await findSection(api, catalog, moreThanTwenty);
      await quiz.goto(sectionId);
      await expect(quiz.preset('quick')).toHaveAttribute('data-state', 'on');
      await expect(quiz.start).toHaveAttribute('data-value', '10');

      // 2. Click the all preset
      await expect(quiz.preset('all')).toBeVisible();
      await quiz.preset('all').click();
      await expect(quiz.preset('all')).toHaveAttribute('data-state', 'on');
      await expect(quiz.preset('quick')).toHaveAttribute('data-state', 'off');
      await expect(quiz.start).toHaveAttribute('data-value', String(questions.length));

      // 3. Start: the run holds the whole section
      await quiz.start.click();
      await expect.poll(() => savedRunIds(page, sectionId)).toEqual(sortedIds(questions));
    },
  );

  test(
    'a preset with no questions is disabled',
    { tag: ['@REQ-QUIZ-04'] },
    async ({ quiz, api, catalog }) => {
      // 1. Fresh guest (no answers)
      const { sectionId } = await findSection(api, catalog, moreThanTwenty);
      await quiz.goto(sectionId);
      await expect(quiz.startWeak).toHaveAttribute('data-value', '0');
      await expect(quiz.startWeak).toBeDisabled();
      await expect(quiz.preset('new')).toBeEnabled();
    },
  );

  test(
    'changing a filter drops the chosen preset',
    { tag: ['@REQ-QUIZ-04'] },
    async ({ quiz, api, catalog }) => {
      // 1. Guest, section S of N > 20 questions; click the all preset
      const { sectionId, questions } = await findSection(api, catalog, moreThanTwenty);
      await quiz.goto(sectionId);
      await quiz.preset('all').click();
      await expect(quiz.preset('all')).toHaveAttribute('data-state', 'on');
      await expect(quiz.start).toHaveAttribute('data-value', String(questions.length));

      // 2. Open the filters and choose 20
      await quiz.openFilters();
      await quiz.count('20').click();
      await expect(quiz.preset('all')).toHaveAttribute('data-state', 'off');
      await expect(quiz.start).toHaveAttribute('data-value', '20');
    },
  );
});
