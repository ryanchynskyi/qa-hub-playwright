// spec: specs/phase3-recall.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { cardGroups, importCards } from '../../src/helpers/recall';

test.describe('Recall on a phone', () => {
  test.use({ device: 'phone', viewport: { width: 390, height: 844 } });

  test(
    'phone picker opens the sheet; a row navigates and closes it',
    { tag: ['@REQ-REC-01'] },
    async ({ page, api, recall }) => {
      const t = cardGroups(await api.recallCards(), 'topicId')[0]!;

      // 1. Phone guest: goto recall
      await recall.goto();
      await expect(recall.picker).toBeVisible();
      await expect(recall.picker).toHaveAttribute('data-state', 'closed');
      await expect(recall.topicList).toHaveCount(0);
      await expect(recall.sheet).toHaveCount(0);

      // 2. Click picker
      await recall.picker.click();
      await expect(recall.sheet).toBeVisible();
      await expect(recall.picker).toHaveAttribute('data-state', 'open');
      await expect(recall.sheetTopic('all')).toHaveAttribute('aria-pressed', 'true');

      // 3. Click sheetTopic(T)
      await recall.sheetTopic(t.id).click();
      await expect(page).toHaveURL(`recall/${t.id}`);
      await expect(recall.sheet).toHaveCount(0);
      await expect(recall.picker).toHaveAttribute('data-state', 'closed');
      await expect(recall.pool).toHaveAttribute('data-value', String(t.cards.length));
    },
  );

  test(
    'phone: the settings row opens and start stays on the first screen',
    { tag: ['@REQ-REC-02'] },
    async ({ page, api, recall }) => {
      const cards = await api.recallCards();
      const t = cardGroups(cards, 'topicId')[0]!;

      // 1. Phone guest: goto recall
      await recall.goto();
      await expect(recall.pool).toBeVisible();
      await expect(recall.pool).toHaveAttribute('data-value', String(cards.length));
      await expect(recall.know).toHaveAttribute('data-value', '0');
      await expect(recall.setToggle).toHaveAttribute('data-state', 'closed');
      await expect(recall.preset('core')).toHaveCount(0);
      await expect(recall.count('10')).toHaveCount(0);

      // 2. Click setToggle
      await recall.setToggle.click();
      await expect(recall.setToggle).toHaveAttribute('data-state', 'open');
      await expect(recall.preset('core')).toBeVisible();
      await expect(recall.dueSwitch).toBeVisible();
      await expect(recall.count('10')).toBeVisible();

      // 3. Without scrolling: the page is longer than the screen, start is fully on it
      await expect
        .poll(() => page.evaluate(() => document.scrollingElement!.scrollHeight > innerHeight))
        .toBe(true);
      await expect(recall.start).toBeInViewport({ ratio: 1 });

      // With the row open, go to a topic through the sheet: the row stays open
      await recall.picker.click();
      await recall.sheetTopic(t.id).click();
      await expect(page).toHaveURL(`recall/${t.id}`);
      await expect(recall.setToggle).toHaveAttribute('data-state', 'open');
    },
  );

  test(
    'the phone shows three how-to steps until the first rating',
    { tag: ['@REQ-REC-10'] },
    async ({ recall }) => {
      // 1. Phone guest: goto recall
      await recall.goto();
      await expect(recall.howSteps).toHaveCount(3);
      for (const removed of recall.removedIntro) await expect(removed).toHaveCount(0);

      // 2. Click start, rate «Не знаю»
      await recall.start.click();
      await recall.rateNext(1);
      await expect(recall.card).toBeVisible();

      // 3. Click finish, then again
      await recall.finish.click();
      await recall.again.click();
      await expect(recall.setup).toBeVisible();
      await expect(recall.hero).toHaveAttribute('data-value', '1');
      await expect(recall.howSteps).toHaveCount(0);
    },
  );

  test(
    'the tab bar shows the due badge',
    { tag: ['@REQ-REC-08'] },
    async ({ api, user, signIn, recall, shell }) => {
      // 1. Account with two cards due today: the «Картки» tab carries the badge
      const [a, b] = (await api.recallCards()).map((card) => card.id);
      await importCards(api, user.token, [
        { id: a!, rating: 1, dueInDays: 0 },
        { id: b!, rating: 3, dueInDays: 0 },
      ]);
      await signIn(user);
      await recall.goto();
      await expect(recall.pool).toHaveAttribute('data-due', '2');
      await expect(shell.tabDueBadge).toBeVisible();
      await expect(shell.tabDueBadge).toHaveAttribute('data-value', '2');
    },
  );
});
