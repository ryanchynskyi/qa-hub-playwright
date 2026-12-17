// spec: specs/phase3-quiz-setup.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import type { ApiClient } from '../../src/api/client';
import type { Catalog, Question } from '../../src/api/schemas';
import { recordAnswer } from '../../src/helpers/quiz-setup';

/** The first section whose questions have two levels: A (of its first question) and B. */
async function twoLevelSection(
  api: ApiClient,
  catalog: Catalog,
): Promise<{ sectionId: string; ofA: Question[]; other: Question }> {
  for (const { id } of catalog.sections) {
    const questions = await api.questions(id);
    const level = questions[0]?.level;
    const other = questions.find((q) => q.level !== level);
    if (other) return { sectionId: id, ofA: questions.filter((q) => q.level === level), other };
  }
  throw new Error('No section with two levels');
}

test.describe('QUIZ-03: passed / failed / new tiles', () => {
  test(
    '2.1 the tiles and the section tab count the latest answer per question',
    { tag: ['@REQ-QUIZ-03'] },
    async ({ quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user: q1 wrong then correct, q2 correct then wrong, q3 skipped
      const sectionId = catalog.sections[0]!.id;
      const questions = await api.questions(sectionId);
      const n = questions.length;
      await recordAnswer(api, user.token, questions[0]!.id, 'wrong');
      await recordAnswer(api, user.token, questions[0]!.id, 'correct');
      await recordAnswer(api, user.token, questions[1]!.id, 'correct');
      await recordAnswer(api, user.token, questions[1]!.id, 'wrong');
      await recordAnswer(api, user.token, questions[2]!.id, 'skipped');

      // 2. Open the section: a skipped question is failed in the tiles, apart in the tab
      await signIn(user);
      await quiz.goto(sectionId);
      await expect(quiz.stats).toHaveAttribute('data-value', String(n));
      await expect(quiz.stats).toHaveAttribute('data-passed', '1');
      await expect(quiz.stats).toHaveAttribute('data-failed', '2');
      await expect(quiz.stats).toHaveAttribute('data-new', String(n - 3));
      const tab = quiz.section(sectionId);
      await expect(tab).toHaveAttribute('data-total', String(n));
      await expect(tab).toHaveAttribute('data-correct', '1');
      await expect(tab).toHaveAttribute('data-wrong', '1');
      await expect(tab).toHaveAttribute('data-skipped', '1');
    },
  );

  test(
    '2.2 the tiles follow the level filter',
    { tag: ['@REQ-QUIZ-03'] },
    async ({ quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user: one question of level A correct, one of level B wrong
      const { sectionId, ofA, other } = await twoLevelSection(api, catalog);
      await recordAnswer(api, user.token, ofA[0]!.id, 'correct');
      await recordAnswer(api, user.token, other.id, 'wrong');
      await signIn(user);
      await quiz.goto(sectionId);
      await expect(quiz.stats).toHaveAttribute('data-passed', '1');
      await expect(quiz.stats).toHaveAttribute('data-failed', '1');

      // 2. Filter by level A
      await quiz.openFilters();
      await quiz.level(ofA[0]!.level).click();
      await expect(quiz.stats).toHaveAttribute('data-value', String(ofA.length));
      await expect(quiz.stats).toHaveAttribute('data-passed', '1');
      await expect(quiz.stats).toHaveAttribute('data-failed', '0');
      await expect(quiz.stats).toHaveAttribute('data-new', String(ofA.length - 1));
    },
  );
});
