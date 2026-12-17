// spec: specs/phase3-kb-nav.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { chaptersOf } from '../../src/helpers/kb';
import { attrs } from '../../src/helpers/locators';

const MIN_KEY = 44;

test.describe('Knowledge base: phone strip and picker sheet', () => {
  test.use({ device: 'phone', viewport: { width: 390, height: 844 } });

  test(
    'phone strip: back to /kb, chapter position and the search icon',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ page, catalog, kb }) => {
      const chapters = chaptersOf(catalog, 'sql');
      const second = chapters[1]!;

      // 1. Open the second sql chapter
      await kb.gotoChapter('sql', second.id);
      await expect(kb.chapterSelect).toHaveAttribute('data-key', second.id);
      await expect(kb.chapterSelect).toHaveText(new RegExp(`\\b2\\D+${chapters.length}\\b`));
      await expect(kb.sidebar).toBeHidden();
      await expect(kb.search).toHaveCount(0);

      // 2. Tap searchOpen
      await kb.searchOpen.click();
      await expect(kb.search).toBeVisible();
      await expect(kb.search).toBeFocused();

      // 3. Tap searchOpen again (the field is empty), then tap back
      await kb.searchOpen.click();
      await expect(kb.search).toHaveCount(0);
      await kb.back.click();
      await expect(page).toHaveURL('kb');
      await expect(kb.home).toBeVisible();
    },
  );

  test(
    'phone sheet: the current chapter is marked, a pick navigates and closes it',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ page, catalog, kb }) => {
      const chapters = chaptersOf(catalog, 'sql');
      const second = chapters[1]!;
      const third = chapters[2]!;

      // 1. Open the second sql chapter, tap chapterSelect
      await kb.gotoChapter('sql', second.id);
      await kb.chapterSelect.click();
      await expect(kb.picker).toBeVisible();
      await expect(kb.pickerTopic('sql')).toHaveAttribute('data-state', 'open');
      await expect(kb.pickerChapter(second.id)).toHaveAttribute('aria-current', 'page');

      // 2. Tap the third sql chapter in the sheet
      await expect(kb.pickerChapter(third.id)).toBeVisible();
      await kb.pickerChapter(third.id).click();
      await expect(page).toHaveURL(`kb/sql/${third.id}`);
      await expect(kb.chapter).toHaveAttribute('data-key', third.id);
      await expect(kb.picker).toHaveCount(0);
    },
  );

  test(
    'phone sheet accordion: opening a topic folds the previous one',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ catalog, kb }) => {
      const sqlIds = chaptersOf(catalog, 'sql').map((c) => c.id);
      const apiIds = chaptersOf(catalog, 'api').map((c) => c.id);

      // 1. Open a sql chapter, tap chapterSelect
      await kb.gotoChapter('sql', sqlIds[0]!);
      await kb.chapterSelect.click();
      await expect
        .poll(() => attrs(kb.pickerTopics, 'data-key'))
        .toEqual(catalog.topics.map((t) => t.id));
      await expect.poll(() => attrs(kb.pickerChapters, 'data-key')).toEqual(sqlIds);

      // 2. Tap the api topic
      await expect(kb.pickerTopic('api')).toBeVisible();
      await kb.pickerTopic('api').click();
      await expect(kb.pickerTopic('api')).toHaveAttribute('data-state', 'open');
      await expect(kb.pickerTopic('sql')).toHaveAttribute('data-state', 'closed');
      await expect.poll(() => attrs(kb.pickerChapters, 'data-key')).toEqual(apiIds);
      await expect(kb.pickerChapters.first()).toBeVisible();
      expect((await kb.pickerTopic('api').boundingBox())!.height).toBeGreaterThanOrEqual(MIN_KEY);
      expect((await kb.pickerChapters.first().boundingBox())!.height).toBeGreaterThanOrEqual(
        MIN_KEY,
      );
    },
  );

  test(
    'phone sheet search finds chapters across topics; Escape and × return the focus',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ catalog, kb }) => {
      const api = chaptersOf(catalog, 'api')[0]!;
      const filter = `${catalog.topics.find((t) => t.id === 'api')!.name} ${api.title}`;

      // 1. Open a sql chapter, press Enter on chapterSelect, filter by an api topic and chapter
      await kb.gotoChapter('sql', chaptersOf(catalog, 'sql')[0]!.id);
      await kb.chapterSelect.press('Enter');
      await kb.pickerSearch.fill(filter);
      await expect(kb.picker).toHaveAttribute('data-view', 'search');
      await expect(kb.pickerChapter(api.id)).toBeVisible();

      // 2. Append a word that matches nothing
      await kb.pickerSearch.fill(`${filter} zzqqxx`);
      await expect(kb.pickerEmpty).toBeVisible();
      await expect(kb.pickerChapters).toHaveCount(0);

      // 3. Press Escape
      await kb.pickerSearch.press('Escape');
      await expect(kb.picker).toHaveCount(0);
      await expect(kb.chapterSelect).toBeFocused();

      // 4. Press Enter on chapterSelect, then tap pickerClose
      await kb.chapterSelect.press('Enter');
      await expect(kb.pickerClose).toBeVisible();
      await kb.pickerClose.click();
      await expect(kb.picker).toHaveCount(0);
      await expect(kb.chapterSelect).toBeFocused();
    },
  );

  test(
    'phone search strip: back and ✕ clear the query',
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ catalog, kb }) => {
      // 1. Open a sql chapter, tap searchOpen, fill 'join'
      await kb.gotoChapter('sql', chaptersOf(catalog, 'sql')[0]!.id);
      await kb.searchOpen.click();
      await kb.search.fill('join');
      await expect(kb.searchResults).toBeVisible();
      await expect(kb.searchBack).toBeVisible();
      await expect(kb.chapterSelect).toBeHidden();

      // 2. Tap searchClear
      await kb.searchClear.click();
      await expect(kb.search).toHaveValue('');
      await expect(kb.search).toBeFocused();
      await expect(kb.searchResults).toHaveCount(0);

      // 3. Fill 'join' again, wait for the results, tap searchBack
      await kb.search.fill('join');
      await expect(kb.searchResults).toBeVisible();
      await kb.searchBack.click();
      await expect(kb.chapter).toBeVisible();
      await expect(kb.chapterSelect).toBeVisible();
      await expect(kb.search).toHaveValue('');
      await expect(kb.searchResults).toHaveCount(0);
    },
  );

  test(
    "phone empty search: 'all chapters' clears the query and opens the sheet",
    { tag: ['@REQ-KB-02', '@prod-safe'] },
    async ({ catalog, kb }) => {
      // 1. Open a sql chapter, tap searchOpen, fill a query with no matches
      await kb.gotoChapter('sql', chaptersOf(catalog, 'sql')[0]!.id);
      await kb.searchOpen.click();
      await kb.search.fill('zzqqxx');
      await expect(kb.searchEmpty).toBeVisible();
      await expect(kb.searchAll).toBeVisible();

      // 2. Tap searchAll
      await kb.searchAll.click();
      await expect(kb.picker).toBeVisible();
      await expect(kb.search).toHaveValue('');
      await expect(kb.searchEmpty).toHaveCount(0);
    },
  );
});
