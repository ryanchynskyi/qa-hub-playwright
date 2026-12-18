// spec: specs/phase3-kb-nav.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { chaptersOf } from '../../src/helpers/kb';
import { attrs } from '../../src/helpers/locators';

test.describe('KB-02: sidebar, phone strip and picker sheet', () => {
  test(
    'the sidebar lists topics and the current topic chapters',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ catalog, kb }) => {
      // 1. Take `catalog`; open a chapter of `sql`
      const firstSix = catalog.topics.slice(0, 6).map((t) => t.id);
      expect(firstSix).toContain('sql');
      const chapterIds = chaptersOf(catalog, 'sql').map((c) => c.id);
      await kb.gotoChapter('sql', chapterIds[0]!);

      await expect(kb.sidebar).toBeVisible();
      await expect.poll(() => attrs(kb.topics, 'data-key')).toEqual(firstSix);
      await expect.poll(() => attrs(kb.chapterLinks('sql'), 'data-key')).toEqual(chapterIds);
    },
  );

  test(
    'a chapter link opens the chapter, marks it current and changes the URL',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ page, catalog, kb }) => {
      const chapters = chaptersOf(catalog, 'sql');
      const first = chapters[0]!.id;
      const second = chapters[1]!.id;

      // 1. Open the first chapter of sql
      await kb.gotoChapter('sql', first);
      await expect(kb.chapterLink(first)).toHaveAttribute('aria-current', 'page');

      // 2. Click the link of the second sql chapter
      await expect(kb.chapterLink(second)).toBeVisible();
      await kb.chapterLink(second).click();
      await expect(page).toHaveURL(`kb/sql/${second}`);
      await expect(kb.chapter).toHaveAttribute('data-key', second);
      await expect(kb.chapterLink(second)).toHaveAttribute('aria-current', 'page');
      await expect(kb.chapterLink(first)).not.toHaveAttribute('aria-current');
    },
  );

  test(
    'the sidebar shows 6 topics, the more button shows and folds the rest',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ catalog, kb }) => {
      const allTopics = catalog.topics.map((t) => t.id);

      // 1. Open a chapter of sql
      await kb.gotoChapter('sql', chaptersOf(catalog, 'sql')[0]!.id);
      await expect(kb.topics).toHaveCount(6);
      await expect(kb.topicsMore).toHaveAttribute('data-value', String(allTopics.length - 6));
      await expect(kb.topicsMore).toHaveAttribute('aria-expanded', 'false');

      // 2. Click `topicsMore`
      await expect(kb.topicsMore).toBeVisible();
      await kb.topicsMore.click();
      await expect.poll(() => attrs(kb.topics, 'data-key')).toEqual(allTopics);
      await expect(kb.topicsMore).toHaveAttribute('aria-expanded', 'true');

      // 3. Click `topicsMore` again
      await kb.topicsMore.click();
      await expect(kb.topics).toHaveCount(6);
      await expect(kb.topicsMore).toHaveAttribute('aria-expanded', 'false');
    },
  );

  test(
    'a current topic beyond the first six stays listed',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ catalog, kb }) => {
      expect(catalog.topics.length).toBeGreaterThan(7);
      const firstSix = catalog.topics.slice(0, 6).map((t) => t.id);
      const last = catalog.topics.at(-1)!.id;
      expect(firstSix).not.toContain(last);
      const chapterId = chaptersOf(catalog, last)[0]!.id;

      // 1. Open the first chapter of the LAST catalog topic
      await kb.gotoChapter(last, chapterId);
      await expect.poll(() => attrs(kb.topics, 'data-key')).toEqual([...firstSix, last]);
      await expect(kb.topicsMore).toHaveAttribute('data-value', String(catalog.topics.length - 7));
      await expect(kb.chapterLink(chapterId)).toBeVisible();
      await expect(kb.chapterLink(chapterId)).toHaveAttribute('aria-current', 'page');
    },
  );

  test(
    'the sheet strip replaces the sidebar at 900 px, not at 901 px',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ page, catalog, kb }) => {
      // 1. Viewport 901 px wide, open a sql chapter
      await page.setViewportSize({ width: 901, height: 800 });
      await kb.gotoChapter('sql', chaptersOf(catalog, 'sql')[0]!.id);
      await expect(kb.sidebar).toBeVisible();
      await expect(kb.chapterSelect).toBeHidden();
      await expect(kb.search).toBeVisible();

      // 2. Viewport 900 px wide
      await page.setViewportSize({ width: 900, height: 800 });
      await expect(kb.sidebar).toBeHidden();
      await expect(kb.back).toBeVisible();
      await expect(kb.chapterSelect).toBeVisible();
      await expect(kb.searchOpen).toBeVisible();
      await expect(kb.search).toHaveCount(0);

      // 3. Open the sheet at 900 px: the script has the same breakpoint as the styles
      await kb.chapterSelect.click();
      await expect(kb.picker).toBeVisible();
    },
  );
});
