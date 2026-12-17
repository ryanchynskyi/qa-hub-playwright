// spec: specs/phase3-quiz-setup.md
// seed: tests/seed.spec.ts
import type { Page } from '@playwright/test';
import { expect, test } from '../../src/fixtures';
import type { ApiClient } from '../../src/api/client';
import type { Catalog } from '../../src/api/schemas';
import { readGuest } from '../../src/helpers/guest-storage';
import { recordUrls } from '../../src/helpers/network';
import { groupsOf, recordAnswer, type QuestionGroup } from '../../src/helpers/quiz-setup';
import { importRuns } from '../../src/helpers/runs';

/** The first section that has a chapter of exactly two questions. */
async function pairGroup(
  api: ApiClient,
  catalog: Catalog,
): Promise<{ sectionId: string; group: QuestionGroup }> {
  for (const { id } of catalog.sections) {
    const group = groupsOf(await api.questions(id)).find((g) => g.questions.length === 2);
    if (group) return { sectionId: id, group };
  }
  throw new Error('No group of two questions');
}

const guestXp = async (page: Page): Promise<number> =>
  (await readGuest(page))?.stats?.totalXp ?? 0;

test.describe('QUIZ-16: wiping a section', () => {
  test(
    '6.1 account: the first click only arms, the second clears answers and history',
    { tag: ['@REQ-QUIZ-16'] },
    async ({ page, quiz, api, catalog, user, signIn }) => {
      // 1. Fresh user: q1 correct, q2 wrong, one finished run
      const sectionId = catalog.sections[0]!.id;
      const questions = await api.questions(sectionId);
      await recordAnswer(api, user.token, questions[0]!.id, 'correct');
      await recordAnswer(api, user.token, questions[1]!.id, 'wrong');
      await importRuns(api, user.token, [{ sectionId, daysAgo: 1, n: 2, y: 1 }]);
      await signIn(user);
      const resets = recordUrls(page, `/sections/${sectionId}/reset`);
      await quiz.goto(sectionId);
      await expect(quiz.stats).toHaveAttribute('data-passed', '1');
      await expect(quiz.stats).toHaveAttribute('data-failed', '1');
      await expect(quiz.attempt).toHaveCount(1);

      // 2. Open the menu and click wipe once: it only arms
      await expect(quiz.menu).toBeVisible();
      await quiz.menu.click();
      await expect(quiz.wipe).toBeVisible();
      await expect(quiz.wipe).toHaveAttribute('data-state', 'idle');
      await quiz.wipe.click();
      await expect(quiz.wipe).toHaveAttribute('data-state', 'armed');
      await expect(quiz.stats).toHaveAttribute('data-passed', '1');
      await expect(quiz.stats).toHaveAttribute('data-failed', '1');
      expect(resets).toHaveLength(0);

      // 3. The second click wipes
      await quiz.wipe.click();
      await expect.poll(() => resets.length).toBe(1);
      await expect(quiz.stats).toHaveAttribute('data-passed', '0');
      await expect(quiz.stats).toHaveAttribute('data-failed', '0');
      await expect(quiz.stats).toHaveAttribute('data-new', String(questions.length));
      await expect(quiz.attempts).toHaveCount(0);

      // 4. Reload: cleared on the server, not only on screen
      await page.reload();
      await expect(quiz.stats).toHaveAttribute('data-new', String(questions.length));
      await expect(quiz.attempts).toHaveCount(0);
    },
  );

  test(
    '6.2 guest: XP stays and the same answers earn nothing again',
    { tag: ['@REQ-QUIZ-16'] },
    async ({ page, quiz, api, catalog }) => {
      // 1. Guest answers a chapter of two questions correctly
      const { sectionId, group } = await pairGroup(api, catalog);
      await quiz.goto(sectionId);
      await quiz.openFilters();
      await quiz.group(group.index).click();
      await quiz.start.click();
      await quiz.answerCorrectly(api);
      await expect(quiz.xpGain).toBeVisible();
      await quiz.goNext();
      await quiz.answerCorrectly(api);
      await expect.poll(() => guestXp(page)).toBeGreaterThan(0);
      const xp = await guestXp(page);

      // 2. Wipe the section: the answers go, the XP stays
      await quiz.goto(sectionId);
      await quiz.menu.click();
      await quiz.wipe.click();
      await expect(quiz.wipe).toHaveAttribute('data-state', 'armed');
      await quiz.wipe.click();
      await expect(quiz.stats).toHaveAttribute('data-passed', '0');
      await expect(quiz.stats).toHaveAttribute('data-failed', '0');
      await expect.poll(() => guestXp(page)).toBe(xp);

      // 3. The same chapter again: the first answer earns nothing
      await quiz.openFilters();
      await quiz.group(group.index).click();
      await quiz.start.click();
      await quiz.answerCorrectly(api);
      await expect(quiz.verdict).toHaveAttribute('data-state', 'correct');
      await expect(quiz.xpGain).toHaveCount(0);

      // 4. Nor does the second
      await quiz.goNext();
      await quiz.answerCorrectly(api);
      await expect(quiz.xpGain).toHaveCount(0);
      await expect.poll(() => guestXp(page)).toBe(xp);
    },
  );
});
