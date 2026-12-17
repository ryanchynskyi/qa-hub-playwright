// spec: specs/phase3-recall.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { importCards } from '../../src/helpers/recall';

test.describe('REC-08 Menu badge', () => {
  test(
    'the badge equals the due cards and is hidden at 0',
    { tag: ['@REQ-REC-08'] },
    async ({ api, user, signIn, recall, shell }) => {
      const [a, b, c, d] = (await api.recallCards()).map((card) => card.id);

      // 1. Account with no due card (one due in 3 days): no badge
      await importCards(api, user.token, [{ id: a!, rating: 5, dueInDays: 3 }]);
      await signIn(user);
      await recall.goto();
      await expect(recall.caughtUp).toBeVisible();
      await expect(shell.dueBadge).toHaveCount(0);

      // 2. Two cards due today, one in 3 days: badge 2
      await importCards(api, user.token, [
        { id: b!, rating: 1, dueInDays: 0 },
        { id: c!, rating: 1, dueInDays: 0 },
        { id: d!, rating: 3, dueInDays: 3 },
      ]);
      await recall.goto();
      await expect(recall.pool).toHaveAttribute('data-due', '2');
      await expect(shell.dueBadge).toBeVisible();
      await expect(shell.dueBadge).toHaveAttribute('data-value', '2');
    },
  );

  test(
    'the badge follows a rating without a reload',
    { tag: ['@REQ-REC-08'] },
    async ({ page, recall, shell }) => {
      // 1. Guest: rate one card «Не знаю» and finish
      await page.clock.install();
      await recall.goto();
      await recall.start.click();
      await recall.session([1]);

      // 2. After the shell's next minute tick the badge shows 1
      await page.clock.fastForward(61_000);
      await expect(shell.dueBadge).toHaveAttribute('data-value', '1');

      // 3. Rate it «Знаю»: the badge is gone
      await recall.again.click();
      await recall.start.click();
      await recall.session([5]);
      await expect(shell.dueBadge).toHaveCount(0);
    },
  );
});
