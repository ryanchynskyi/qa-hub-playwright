// spec: specs/phase3-quiz-setup.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import type { ApiClient } from '../../src/api/client';
import type { Catalog } from '../../src/api/schemas';
import { readSavedRun } from '../../src/helpers/quiz-run';
import { groupsOf, type QuestionGroup } from '../../src/helpers/quiz-setup';

/** Answers of each question of the group before the run: 3 never, 2 once, the rest twice. */
const ARRANGED_ATTEMPTS = [0, 0, 0, 1, 1, 2, 2, 2, 2];

/** The first section of the catalog with a group of 8 or 9 questions. */
async function mediumGroup(
  api: ApiClient,
  catalog: Catalog,
): Promise<{ sectionId: string; group: QuestionGroup }> {
  for (const { id } of catalog.sections) {
    const group = groupsOf(await api.questions(id)).find(
      (g) => g.questions.length === 8 || g.questions.length === 9,
    );
    if (group) return { sectionId: id, group };
  }
  throw new Error('No group of 8 or 9 questions');
}

test.describe('QUIZ-05: order of a new run', () => {
  test(
    '4.1 never-answered questions come first, then the fewest attempts',
    { tag: ['@REQ-QUIZ-05'] },
    async ({ page, quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user, a group g of 8 or 9 questions: g[0..2] unanswered, g[3..4] answered once,
      // the rest twice
      const { sectionId, group } = await mediumGroup(api, catalog);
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
      const run = await readSavedRun(page, sectionId);
      expect([...run!.ids].sort()).toEqual(group.questions.map((q) => q.id).sort());
    },
  );
});
