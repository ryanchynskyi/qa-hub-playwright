// spec: specs/phase3-kb-nav.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { chaptersOf } from '../../src/helpers/kb';

test.describe('Knowledge base search', () => {
  test(
    'a hit opens its chapter and article',
    { tag: ['@REQ-KB-05', '@prod-safe'] },
    async ({ page, api, catalog, kb }) => {
      // 1. Take a 'left join' hit past the first article, open the first sql chapter and search
      const hit = (await api.search('left join')).find((h) => h.index > 0)!;
      expect(hit).toBeDefined();
      await kb.gotoChapter('sql', chaptersOf(catalog, 'sql')[0]!.id);
      await kb.search.fill('left join');
      await expect(kb.searchHit(hit.articleId)).toBeVisible();

      // 2. Click the hit
      await kb.searchHit(hit.articleId).click();
      await expect(page).toHaveURL(`kb/${hit.topicId}/${hit.chapterId}/${hit.index}`);
      await expect(kb.article(hit.articleId)).toHaveAttribute('data-state', 'open');
      await expect(kb.searchResults).toHaveCount(0);
    },
  );

  test(
    'a capped result list says 40+',
    { tag: ['@REQ-KB-05', '@prod-safe'] },
    async ({ api, catalog, kb }) => {
      // 1. The API returns 40 hits for 'the'; search it on a sql chapter
      expect(await api.search('the')).toHaveLength(40);
      await kb.gotoChapter('sql', chaptersOf(catalog, 'sql')[0]!.id);
      await kb.search.fill('the');
      await expect(kb.searchHits).toHaveCount(40);
      await expect(kb.searchCount).toHaveAttribute('data-value', '40');
      await expect(kb.searchCount).toContainText('40+');
    },
  );

  test(
    'category hits need all the words, in any case',
    { tag: ['@REQ-KB-05', '@prod-safe'] },
    async ({ catalog, kb }) => {
      // 1. Search a chapter title's words reversed, all upper case
      const chapters = chaptersOf(catalog, 'sql');
      const chapter = chapters.find(
        (c) => c.title.trim().split(/\s+/).length > 1 && /[а-яіїєґ]/i.test(c.title),
      )!;
      const query = chapter.title.trim().split(/\s+/).reverse().join(' ').toUpperCase();
      expect(query).not.toBe(chapter.title);
      await kb.gotoChapter('sql', chapters[0]!.id);
      await kb.search.fill(query);
      await expect(kb.sectionHit(chapter.id)).toBeVisible();

      // 2. Add a word that matches nothing
      await kb.search.fill(`${query} zzqqxx`);
      await expect(kb.searchEmpty).toBeVisible();
      await expect(kb.sectionHits).toHaveCount(0);
    },
  );

  test(
    'the English site finds English texts',
    { tag: ['@REQ-KB-06', '@prod-safe'] },
    async ({ page, api, catalog, kb }) => {
      // 1. Take the first English 'primary key' hit, search it on an English sql chapter
      const hit = (await api.search('primary key', undefined, 'en'))[0]!;
      await kb.gotoChapter('sql', chaptersOf(catalog, 'sql')[0]!.id, undefined, 'en');
      await kb.search.fill('primary key');
      await expect(kb.searchHit(hit.articleId)).toContainText(hit.title);

      // 2. Click the hit
      await kb.searchHit(hit.articleId).click();
      await expect(page).toHaveURL(`en/kb/${hit.topicId}/${hit.chapterId}/${hit.index}`);
      await expect(kb.article(hit.articleId)).toHaveAttribute('data-state', 'open');
      await expect(kb.article(hit.articleId)).toContainText(hit.title);
    },
  );
});
