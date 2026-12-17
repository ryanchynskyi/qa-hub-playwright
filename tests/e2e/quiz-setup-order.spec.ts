// spec: specs/phase3-quiz-setup.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import type { Question } from '../../src/api/schemas';
import { readSavedRun, savedRunIds } from '../../src/helpers/quiz-run';
import {
  findSection,
  groupsOf,
  narrowLevel,
  ofLevel,
  recordAnswer,
  sortedIds,
  type QuestionGroup,
} from '../../src/helpers/quiz-setup';

/** Answers of each question of the group before the run: 3 never, 2 once, the rest twice. */
const ARRANGED_ATTEMPTS = [0, 0, 0, 1, 1, 2, 2, 2, 2];

/** A group of 8 or 9 questions: every tier of ARRANGED_ATTEMPTS is in it. */
const mediumGroup = (questions: Question[]): QuestionGroup | undefined =>
  groupsOf(questions).find((g) => g.questions.length === 8 || g.questions.length === 9);

test.describe('QUIZ-05: order of a new run', () => {
  test(
    'never-answered questions come first, then the fewest attempts',
    { tag: ['@REQ-QUIZ-05'] },
    async ({ page, quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user, a group g of 8 or 9 questions: g[0..2] unanswered, g[3..4] answered once,
      // the rest twice
      const { sectionId, found: group } = await findSection(api, catalog, mediumGroup);
      const tiers = ARRANGED_ATTEMPTS.slice(0, group.questions.length);
      for (const q of group.questions.slice(3)) await api.checkAnswer(q.id, null, user.token);
      for (const q of group.questions.slice(5)) await api.checkAnswer(q.id, null, user.token);
      const progress = await api.progress(user.token);
      expect(group.questions.map((q) => progress.questions[q.id]?.attempts ?? 0)).toEqual(tiers);

      // 2. Open the filters, choose group g and every question
      await signIn(user);
      await quiz.goto(sectionId);
      await quiz.openFilters();
      await quiz.group(group.index).click();
      await quiz.count('all').click();
      await expect(quiz.start).toHaveAttribute('data-value', String(group.questions.length));
      await expect(quiz.start).toBeEnabled();

      // 3. Start: the run goes tier by tier and holds exactly the group
      await quiz.start.click();
      const attemptsById = new Map(group.questions.map((q, i) => [q.id, tiers[i]!]));
      await expect
        .poll(async () =>
          (await readSavedRun(page, sectionId))?.ids.map((id) => attemptsById.get(id)),
        )
        .toEqual(tiers);
      expect(await savedRunIds(page, sectionId)).toEqual(sortedIds(group.questions));
    },
  );

  // The default start of the screen picks its questions by itself, not through the filters.
  test(
    'the quick preset takes the never-answered questions of the chosen level first',
    { tag: ['@REQ-QUIZ-05', '@REQ-QUIZ-04'] },
    async ({ page, quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user, a level of 11 to 19 questions with only 10 of them never answered
      const { sectionId, questions, found: level } = await findSection(api, catalog, narrowLevel);
      const pool = ofLevel(questions, level);
      for (const q of pool.slice(10)) await recordAnswer(api, user.token, q.id, 'skipped');

      // 2. Choose the level, then the quick preset: it keeps the level
      await signIn(user);
      await quiz.goto(sectionId);
      await quiz.openFilters();
      await quiz.level(level).click();
      await quiz.closeFilters();
      await quiz.preset('quick').click();
      await expect(quiz.preset('quick')).toHaveAttribute('data-state', 'on');
      await expect(quiz.start).toHaveAttribute('data-value', '10');

      // 3. Start: exactly the 10 never-answered ones
      await quiz.start.click();
      await expect.poll(() => savedRunIds(page, sectionId)).toEqual(sortedIds(pool.slice(0, 10)));
    },
  );
});
