// spec: specs/phase2-resume.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import type { Catalog } from '../../src/api/schemas';
import { readGuest } from '../../src/helpers/guest-storage';
import type { KbPage } from '../../src/pages/kb-page';

type Chapter = Catalog['chapters'][number];

function firstChapter(catalog: Catalog, fits: (count: number) => boolean): Chapter {
  const chapter = catalog.chapters.find((c) => fits(c.articleCount));
  if (!chapter) throw new Error('No chapter with the needed number of articles');
  return chapter;
}

/** Opens the chapter and returns its article ids once all of them are in the DOM. */
async function open(kb: KbPage, chapter: Chapter): Promise<string[]> {
  await kb.gotoChapter(chapter.topicId, chapter.id);
  await expect(kb.articles).toHaveCount(chapter.articleCount);
  return kb.articleIds();
}

async function expectOnlyOpen(kb: KbPage, articleId: string): Promise<void> {
  await expect(kb.openArticles).toHaveCount(1);
  await expect(kb.openArticles).toHaveAttribute('data-key', articleId);
}

test.describe('KB-07: article switcher of a chapter', () => {
  test(
    'KB-1 kb-article-pick shows exactly the picked article',
    { tag: ['@REQ-KB-07'] },
    async ({ kb, catalog }) => {
      // 1. Guest: open the first chapter with at least 3 articles
      const ids = await open(
        kb,
        firstChapter(catalog, (n) => n >= 3),
      );
      await expectOnlyOpen(kb, ids[0]!);
      await expect(kb.pick(ids[0]!)).toHaveAttribute('aria-pressed', 'true');

      // 2. Click pick(ids[2])
      await kb.pick(ids[2]!).click();
      await expectOnlyOpen(kb, ids[2]!);
      await expect(kb.article(ids[0]!)).toBeHidden();
      await expect(kb.pick(ids[2]!)).toHaveAttribute('aria-pressed', 'true');
      await expect(kb.pick(ids[0]!)).toHaveAttribute('aria-pressed', 'false');
    },
  );

  test(
    'KB-2 kb-article-next walks to the next article and is absent on the last',
    { tag: ['@REQ-KB-07'] },
    async ({ kb, catalog }) => {
      // 1. Guest: open the first chapter with at least 3 articles
      const ids = await open(
        kb,
        firstChapter(catalog, (n) => n >= 3),
      );

      // 2. Click «next» of every article but the last, which has none
      for (const [i, next] of ids.slice(1).entries()) {
        await kb.nextIn(ids[i]!).click();
        await expectOnlyOpen(kb, next);
      }
      await expect(kb.nextIn(ids.at(-1)!)).toHaveCount(0);
    },
  );

  test(
    'KB-3 Усі shows every article without counting them as read; Згорнути returns to one',
    { tag: ['@REQ-KB-07'] },
    async ({ page, kb, catalog }) => {
      const readIds = async () => Object.keys((await readGuest(page))?.articlesRead ?? {}).sort();

      // 1. Guest: open the first chapter with at least 3 articles
      const ids = await open(
        kb,
        firstChapter(catalog, (n) => n >= 3),
      );
      await expect.poll(readIds).toEqual([ids[0]!]);

      // 2. Click toggleAll
      await kb.toggleAll.click();
      await expect(kb.toggleAll).toHaveAttribute('aria-pressed', 'true');
      await expect(kb.openArticles).toHaveCount(ids.length);
      expect(await readIds()).toEqual([ids[0]!]);

      // 3. Click collapseIn(ids[2]): showing one counts as reading it, and only it
      await kb.collapseIn(ids[2]!).click();
      await expect(kb.toggleAll).toHaveAttribute('aria-pressed', 'false');
      await expectOnlyOpen(kb, ids[2]!);
      await expect.poll(readIds).toEqual([ids[0]!, ids[2]!].sort());
    },
  );

  test(
    'KB-4 a deep link opens its article, not the first',
    { tag: ['@REQ-KB-07'] },
    async ({ page, kb, api, catalog }) => {
      // 1. Guest, fresh context: open the deep link to the second article
      const chapter = firstChapter(catalog, (n) => n >= 3);
      const ids = (await api.chapter(chapter.id)).articles.map((a) => a.id);
      await kb.gotoChapter(chapter.topicId, chapter.id, 1);
      await expectOnlyOpen(kb, ids[1]!);
      await expect(kb.pick(ids[1]!)).toHaveAttribute('aria-pressed', 'true');
      await expect
        .poll(async () => Object.keys((await readGuest(page))?.articlesRead ?? {}))
        .toEqual([ids[1]!]);
    },
  );

  test(
    'KB-5 a chapter with a single article has no switcher',
    { tag: ['@REQ-KB-07'] },
    async ({ kb, catalog }) => {
      // 1. Guest: open the first chapter with one article; it has rendered and has no switcher
      const chapter = firstChapter(catalog, (n) => n === 1);
      await kb.gotoChapter(chapter.topicId, chapter.id);
      await expect(kb.openArticles).toHaveCount(1);
      await expect(kb.switcher).toHaveCount(0);
    },
  );
});
