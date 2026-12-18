// spec: specs/phase3-recall.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { importCards, topicsBySize } from '../../src/helpers/recall';

test.describe('REC-09 Progress by topic', () => {
  test(
    'rows per rated topic with score, link and the weakest marked; hidden before a rating',
    { tag: ['@REQ-REC-09'] },
    async ({ page, api, user, signIn, recall }) => {
      // 1. Account with nothing rated: no progress rows
      const topics = topicsBySize(await api.recallCards());
      const x = topics[0]!;
      const y = topics.at(-1)!;
      const nX = x.cards.length;
      const nY = y.cards.length;
      expect(Math.round(100 / nX)).not.toBe(Math.round(100 / nY));
      await signIn(user);
      await recall.goto();
      await expect(recall.setup).toBeVisible();
      await expect(recall.progressBlock).toHaveCount(0);
      await expect(recall.progressRows).toHaveCount(0);

      // 2. X: 5 and 1, Y: 3 and 3, all due today
      await importCards(api, user.token, [
        { id: x.cards[0]!.id, rating: 5, dueInDays: 0 },
        { id: x.cards[1]!.id, rating: 1, dueInDays: 0 },
        { id: y.cards[0]!.id, rating: 3, dueInDays: 0 },
        { id: y.cards[1]!.id, rating: 3, dueInDays: 0 },
      ]);
      await recall.goto();
      await expect(recall.progressBlock).toBeVisible();
      await expect(recall.progressRows).toHaveCount(2);
      await expect(recall.progressRows.nth(0)).toHaveAttribute('data-key', y.id);
      await expect(recall.progressRows.nth(1)).toHaveAttribute('data-key', x.id);

      // 3. Read both rows
      for (const { topic, n } of [
        { topic: x, n: nX },
        { topic: y, n: nY },
      ]) {
        const row = recall.progressRow(topic.id);
        await expect(row).toHaveAttribute('data-value', '2');
        await expect(row).toHaveAttribute('data-total', String(n));
        await expect(row).toHaveAttribute('data-due', '2');
        await expect(row).toHaveText(new RegExp(`\\D${Math.round(100 / n)}$`));
      }
      await expect(recall.progressLink(y.id)).toHaveAttribute('data-state', 'weak');
      await expect(recall.progressLink(x.id)).not.toHaveAttribute('data-state');

      // 4. Click the link of X
      await recall.progressLink(x.id).click();
      await expect(page).toHaveURL(`recall/${x.id}`);
      await expect(recall.pool).toHaveAttribute('data-value', String(nX));
    },
  );

  test(
    'a topic above the goal is not marked',
    { tag: ['@REQ-REC-09'] },
    async ({ api, user, signIn, recall }) => {
      // 1. Account: every card of the smallest topic rated 5, due today
      const t = topicsBySize(await api.recallCards())[0]!;
      await importCards(
        api,
        user.token,
        t.cards.map((card) => ({ id: card.id, rating: 5 as const, dueInDays: 0 })),
      );

      // 2. goto recall: one row, 100, not marked
      await signIn(user);
      await recall.goto();
      await expect(recall.progressRows).toHaveCount(1);
      await expect(recall.progressRow(t.id)).toHaveText(/\D100$/);
      await expect(recall.progressLink(t.id)).not.toHaveAttribute('data-state');
    },
  );
});
