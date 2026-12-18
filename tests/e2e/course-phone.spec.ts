// spec: specs/phase3-courses.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import {
  chapterOf,
  GUEST_CHAPTERS,
  longestCodeArticle,
  type CourseChapter,
} from '../../src/helpers/course';
import { articleStep } from '../../src/pages/course-step-page';

const guestChapters = (course: CourseChapter[]) => course.slice(0, GUEST_CHAPTERS);

test.describe('CRS-11 Phone layout of the course', () => {
  test.use({ device: 'phone', viewport: { width: 360, height: 740 } });

  test(
    'the outline sheet opens, an item closes it, ✕ closes it',
    { tag: '@REQ-CRS-11' },
    async ({ page, courseStep, course }) => {
      const full = chapterOf(guestChapters(course), 'full');
      const secondArticle = new RegExp(`/course/playwright/${full.id}/article/2$`);

      // 1. Open the sheet: the chapter's steps in order
      await courseStep.gotoArticle(full.id, 1);
      await expect(courseStep.outlineToggle).toBeVisible();
      await courseStep.outlineToggle.click();
      await expect(courseStep.outlineSheet).toBeVisible();
      await expect
        .poll(() => courseStep.outlineKeys())
        .toEqual([...full.articles.map(articleStep), 'practice', 'test', 'cards']);

      // 2. The item of article 2 closes the sheet and opens it
      await courseStep.sheetItem(articleStep(full.articles[1]!)).click();
      await expect(courseStep.outlineSheet).toBeHidden();
      await expect(page).toHaveURL(secondArticle);

      // 3. ✕ closes the sheet and stays on the step
      await courseStep.outlineToggle.click();
      await expect(courseStep.outlineSheet).toBeVisible();
      await courseStep.outlineClose.click();
      await expect(courseStep.outlineSheet).toBeHidden();
      await expect(page).toHaveURL(secondArticle);
    },
  );

  test(
    'progress line, and a long code line scrolls inside its block without page scroll',
    { tag: '@REQ-CRS-11' },
    async ({ courseStep, shell, api, course }) => {
      const { chapter, n } = await longestCodeArticle(api, guestChapters(course));

      // 1. The progress line counts the chapter's articles
      await courseStep.gotoArticle(chapter.id, n);
      await expect(courseStep.progressLine).toHaveAttribute('data-value', String(n));
      await expect(courseStep.progressLine).toHaveAttribute(
        'data-total',
        String(chapter.articles.length),
      );

      // 2. The widest code block scrolls sideways itself
      await expect(courseStep.articleCode).not.toHaveCount(0);
      const { overflow, moved } = await courseStep.scrollWidestCode(courseStep.articleCode);
      expect(overflow).toBeGreaterThan(0);
      expect(moved).toBe(overflow);

      // 3. The page does not
      expect(await shell.sidewaysScroll()).toBe(0);
    },
  );

  test(
    'the bottom panels of the article and Практика stand above the tab bar, ≥ 44 px',
    { tag: '@REQ-CRS-11' },
    async ({ courseStep, quiz, shell, course }) => {
      const full = chapterOf(guestChapters(course), 'full');

      // 1. The article's «Далі»
      await courseStep.gotoArticle(full.id, 1);
      await shell.expectAboveTabbar(courseStep.next);

      // 2. Практика before answering
      await courseStep.gotoStep(full.id, 'practice');
      await shell.expectAboveTabbar(courseStep.reread);

      // 3. Практика after answering
      await quiz.options.first().click();
      await shell.expectAboveTabbar(quiz.next);
    },
  );

  test(
    'Практика: the code scrolls inside its block, the page does not',
    { tag: '@REQ-CRS-11' },
    async ({ courseStep, shell, course }) => {
      const chapter = guestChapters(course).find((c) => c.code.length > 0)!;

      await courseStep.gotoStep(chapter.id, 'practice');
      await expect(courseStep.code).toBeVisible();
      const { overflow, moved } = await courseStep.scrollWidestCode(courseStep.code);
      expect(overflow).toBeGreaterThan(0);
      expect(moved).toBe(overflow);
      expect(await shell.sidewaysScroll()).toBe(0);
    },
  );

  test.describe('result', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test(
      'the bottom panel of the result stands above the tab bar, ≥ 44 px',
      { tag: '@REQ-CRS-11' },
      async ({ courseStep, shell, course }) => {
        const full = chapterOf(guestChapters(course), 'full');

        // 4. The result of an unfinished chapter
        await courseStep.gotoStep(full.id, 'result');
        await shell.expectAboveTabbar(courseStep.next);
      },
    );
  });
});
