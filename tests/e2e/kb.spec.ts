import { expect, test } from '../../src/fixtures';
import { readGuest } from '../../src/helpers/guest-storage';
import { numberValue } from '../../src/helpers/locators';

// Prod-safe: a guest's article reads and XP stay in localStorage, nothing is posted.
test.describe('knowledge base', { tag: ['@REQ-KB-01', '@prod-safe'] }, () => {
  test.beforeEach(async ({ kb }) => {
    await kb.gotoTopic('sql');
  });

  test('search shows results from 2 characters on', { tag: ['@REQ-KB-05'] }, async ({ kb }) => {
    await kb.search.fill('j');
    // One character never searches: wait for the debounce window by asserting state, not time.
    await expect(kb.searchResults).toHaveCount(0);

    await kb.search.fill('join');
    await expect(kb.searchResults).toBeVisible();
    await expect(kb.searchHits.first()).toBeVisible();
    expect(await numberValue(kb.searchResults)).toBeGreaterThan(0);
  });

  test('nonsense finds nothing', { tag: ['@REQ-KB-05'] }, async ({ kb }) => {
    await kb.search.fill('zzqqxx');
    await expect(kb.searchEmpty).toBeVisible();
  });

  test(
    'showing an article for the first time gives XP once',
    { tag: ['@REQ-KB-04'] },
    async ({ page, kb, shell }) => {
      const [first, second, third] = await kb.articleIds();
      // The first article counts as read when the chapter opens.
      await expect.poll(() => shell.totalXp()).toBeGreaterThanOrEqual(2);
      const before = await shell.totalXp();

      await kb.showArticle(second!);
      // +2 for the first read; a daily task may add more, so the check is relative.
      await expect.poll(() => shell.totalXp()).toBeGreaterThanOrEqual(before + 2);

      // After a reload the page no longer remembers what it showed: the saved progress decides.
      // The third article is new, so its read proves that the repeated ones were processed.
      await kb.showArticle(first!);
      await page.reload();
      await kb.showArticle(second!);
      await kb.showArticle(third!);
      await expect
        .poll(async () =>
          (await readGuest(page))?.xpLog
            .filter((grant) => grant.reason === 'article_read')
            .map((grant) => [grant.refId, grant.amount]),
        )
        .toEqual([
          [first, 2],
          [second, 2],
          [third, 2],
        ]);
    },
  );
});
