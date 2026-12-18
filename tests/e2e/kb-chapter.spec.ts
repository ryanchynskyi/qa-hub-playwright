// spec: specs/phase3-kb-nav.md
// seed: tests/seed.spec.ts

import type { Catalog } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';
import { answerAs } from '../../src/helpers/hardest';
import { cardsOf, chaptersOf, questionsOf } from '../../src/helpers/kb';

const withQuestionsNoCards = (catalog: Catalog) =>
  catalog.chapters.find(
    (c) => questionsOf(catalog, c.id).length > 0 && cardsOf(catalog, c.id).length === 0,
  )!;

const withoutQuestions = (catalog: Catalog) =>
  catalog.chapters.find((c) => questionsOf(catalog, c.id).length === 0)!;

test.describe('KB-03: the chapter card', () => {
  test(
    'title, article count and the quiz figure of the account',
    { tag: ['@REQ-KB-03'] },
    async ({ api, catalog, kb, user, signIn }) => {
      const chapter = chaptersOf(catalog, 'sql')[0]!;
      const questions = questionsOf(catalog, chapter.id);

      // 1. Answer the first question right and the second wrong, open the chapter signed in
      await answerAs(api, [user.token], questions[0]!.id, 1);
      await answerAs(api, [user.token], questions[1]!.id, 0);
      await signIn(user);
      await kb.gotoChapter('sql', chapter.id);
      await expect(kb.chapterTitle).toHaveText(chapter.title);

      // 2. Read the meta line
      await expect(kb.articleCount).toHaveAttribute('data-value', String(chapter.articleCount));
      await expect(kb.testsStat).toHaveAttribute('data-total', String(questions.length));
      await expect(kb.testsStat).toHaveAttribute('data-value', '1');
    },
  );

  test(
    'links to the chapter quiz and the chapter recall',
    { tag: ['@REQ-KB-03', '@prod-safe'] },
    async ({ page, catalog, kb }) => {
      const chapterId = chaptersOf(catalog, 'sql')[1]!.id;
      const sectionIds = [...new Set(questionsOf(catalog, chapterId).map((q) => q.sectionId))];
      expect(sectionIds).toHaveLength(1);
      const sectionId = sectionIds[0]!;
      const cards = cardsOf(catalog, chapterId).length;
      expect(cards).toBeGreaterThan(0);

      // 1. Open the second sql chapter
      await kb.gotoChapter('sql', chapterId);
      await expect(kb.endCard).toBeVisible();
      await expect(kb.quizLink).toBeVisible();
      await expect(kb.quizLink).toHaveAttribute('data-key', sectionId);
      await expect(kb.quizMetaLink).toBeVisible();
      await expect(kb.quizMetaLink).toHaveAttribute('data-key', sectionId);
      const quizHref = new RegExp(`/quiz/${sectionId}\\?ch=${chapterId}$`);
      await expect(kb.quizMetaLink).toHaveAttribute('href', quizHref);
      await expect(kb.recallLink).toHaveAttribute('data-value', String(cards));

      // 2. Click `quizLink`
      await kb.quizLink.click();
      await expect(page).toHaveURL(quizHref);

      // 3. Go back, click `recallLink`
      await page.goBack();
      await expect(kb.chapter).toHaveAttribute('data-key', chapterId);
      await expect(kb.recallLink).toBeVisible();
      await kb.recallLink.click();
      await expect(page).toHaveURL(new RegExp(`/recall/ch/${chapterId}$`));
    },
  );

  test(
    'no recall link in a chapter without cards',
    { tag: ['@REQ-KB-03', '@prod-safe'] },
    async ({ catalog, kb }) => {
      const chapter = withQuestionsNoCards(catalog);

      // 1. Open a catalog chapter that has questions and no recall cards
      await kb.gotoChapter(chapter.topicId, chapter.id);
      await expect(kb.quizLink).toBeVisible();
      await expect(kb.recallLink).toHaveCount(0);
    },
  );

  test(
    'no quiz in a chapter without questions',
    { tag: ['@REQ-KB-03', '@prod-safe'] },
    async ({ catalog, kb }) => {
      const chapter = withoutQuestions(catalog);

      // 2. Open a catalog chapter with no questions
      await kb.gotoChapter(chapter.topicId, chapter.id);
      await expect(kb.chapterTitle).toBeVisible();
      await expect(kb.articleCount).toBeVisible();
      await expect(kb.quizLink).toHaveCount(0);
      await expect(kb.quizMetaLink).toHaveCount(0);
      await expect(kb.endCard).toHaveCount(0);
      await expect(kb.testsStat).toHaveCount(0);
    },
  );

  test(
    'previous and next chapter stay inside the topic',
    { tag: ['@REQ-KB-03', '@prod-safe'] },
    async ({ page, catalog, kb }) => {
      expect(catalog.topics[0]!.id).not.toBe('sql');
      const chapters = chaptersOf(catalog, 'sql');
      const first = chapters[0]!.id;
      const second = chapters[1]!.id;

      // 1. Open the first chapter of sql
      await kb.gotoChapter('sql', first);
      await expect(kb.nextChapter).toHaveAttribute('data-key', second);
      await expect(kb.prevChapter).toHaveCount(0);

      // 2. Click `nextChapter`
      await expect(kb.nextChapter).toBeVisible();
      await kb.nextChapter.click();
      await expect(page).toHaveURL(`kb/sql/${second}`);
      await expect(kb.chapter).toHaveAttribute('data-key', second);
      await expect(kb.prevChapter).toHaveAttribute('data-key', first);

      // 3. Click `prevChapter`
      await expect(kb.prevChapter).toBeVisible();
      await kb.prevChapter.click();
      await expect(kb.chapter).toHaveAttribute('data-key', first);

      // 4. Open the last sql chapter
      await kb.gotoChapter('sql', chapters.at(-1)!.id);
      await expect(kb.prevChapter).toBeVisible();
      await expect(kb.nextChapter).toHaveCount(0);
    },
  );
});
