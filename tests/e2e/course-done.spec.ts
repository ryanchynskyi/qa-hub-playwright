// spec: specs/phase3-courses.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import {
  answerInCourse,
  ARTICLE_XP,
  chapterAt,
  courseRecord,
  FIRST_CORRECT_XP,
  GUEST_CHAPTERS,
  importCourses,
  SUMMARY_ROWS,
  withMistakes,
  type CourseChapter,
} from '../../src/helpers/course';
import { seedGuestCourses } from '../../src/helpers/guest-storage';

/** The score counts the Тест of a chapter, or its Практика when it has no Тест. */
const scoredTotal = (course: CourseChapter[]) =>
  course.reduce((n, c) => n + (c.plain.length || c.code.length), 0);

const anyQuestion = (c: CourseChapter) => c.plain[0] ?? c.code[0]!;

/** The first chapter from place 4 on with a code question and a Тест that is not one of `taken`. */
const codeChapter = (course: CourseChapter[], taken: CourseChapter[]) =>
  course.slice(3).find((c) => c.code.length > 0 && c.plain.length > 0 && !taken.includes(c))!;

test.describe('CRS-07 Course summary /course/<slug>/done', () => {
  test(
    'a guest is sent to the course page, whatever they have done',
    { tag: '@REQ-CRS-07' },
    async ({ page, coursePage, courseDone, course }) => {
      // Every question, card and article recorded; /done goes to the course page
      await coursePage.goto();
      await expect(coursePage.root).toBeVisible();
      await seedGuestCourses(page, { playwright: courseRecord(course, Date.now()) });
      await coursePage.goto();
      // The record is read: a guest counts the two open chapters only.
      await expect(coursePage.progress).toHaveAttribute('data-value', String(GUEST_CHAPTERS));
      await courseDone.goto();
      await expect(coursePage.root).toBeVisible();
      await expect(page).toHaveURL('course/playwright');
      await expect(courseDone.root).toHaveCount(0);
    },
  );

  test(
    'a course with one card left is not finished: its page opens instead',
    { tag: '@REQ-CRS-07' },
    async ({ page, coursePage, courseDone, api, course, user, signIn }) => {
      const full = courseRecord(course, Date.now());
      const card = [...course].reverse().find((c) => c.cards.length > 0)!.cards[0]!;
      const cards = Object.fromEntries(Object.entries(full.cards).filter(([id]) => id !== card));
      await importCourses(api, user.token, { playwright: { ...full, cards } });
      await signIn(user);
      await courseDone.goto();
      await expect(coursePage.progress).toHaveAttribute('data-value', String(course.length - 1));
      await expect(coursePage.root).toBeVisible();
      await expect(page).toHaveURL('course/playwright');
      await expect(courseDone.root).toHaveCount(0);
    },
  );

  test(
    'a finished course shows the score, the XP chip and the tiles, and Enter opens /recall',
    { tag: '@REQ-CRS-07' },
    async ({ page, courseDone, api, catalog, course, user, signIn }) => {
      const [right, wrong] = chapterAt(course, 1).plain;

      // 1. One right answer in the course, then the whole course with one mistake
      await answerInCourse(api, user.token, right!);
      await importCourses(api, user.token, {
        playwright: withMistakes(courseRecord(course, Date.now()), [wrong!]),
      });
      await signIn(user);
      await courseDone.goto();
      await expect(courseDone.root).toBeVisible();

      // 2. The score: all right but one, with the percent
      const total = scoredTotal(course);
      const correct = total - 1;
      await expect(courseDone.score).toHaveAttribute('data-value', String(correct));
      await expect(courseDone.score).toHaveAttribute('data-total', String(total));
      await expect(courseDone.score).toContainText(`${Math.round((correct / total) * 100)}%`);

      // 3. XP: every article read plus the one first right answer. Articles count even when they
      // earned no XP: the app's documented shortcut (`chapterXp`, apps/web/src/lib/course.ts).
      const articles = course.flatMap((c) => c.articles).length;
      const level = catalog.questions.find((q) => q.id === right)!.level;
      await expect(courseDone.xp).toHaveAttribute(
        'data-value',
        String(ARTICLE_XP * articles + FIRST_CORRECT_XP[level]),
      );

      // 4. The three desktop tiles
      const tiles = [
        ['chapters', course.length],
        ['articles', articles],
        ['cards', course.flatMap((c) => c.cards).length],
      ] as const;
      for (const [key, count] of tiles) {
        await expect(courseDone.stat(key)).toHaveAttribute('data-value', String(count));
        await expect(courseDone.stat(key)).toHaveAttribute('data-total', String(count));
      }

      // 5. Enter with nothing focused opens /recall
      await expect(courseDone.recall).toBeVisible();
      await expect(courseDone.recall).toHaveAttribute('href', '/recall');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('recall');
    },
  );

  test(
    'chapters with mistakes come first, six rows, the rest behind «Ще N», a row opens the result',
    { tag: '@REQ-CRS-07' },
    async ({ page, courseDone, courseStep, api, course, user, signIn }) => {
      const [last, third] = [course.at(-1)!, course.at(-3)!];
      const practiceOnly = codeChapter(course, [last, third]);
      const failed = [practiceOnly, third, last].sort((a, b) => a.position - b.position);
      const clean = course.filter((c) => !failed.includes(c));

      // 1. Mistakes in three chapters: those rows first, then the first clean ones
      await importCourses(api, user.token, {
        playwright: withMistakes(courseRecord(course, Date.now()), [
          third.plain[0]!,
          last.plain[0]!,
          practiceOnly.code[0]!,
        ]),
      });
      await signIn(user);
      await courseDone.goto();
      const shown = [...failed, ...clean.slice(0, SUMMARY_ROWS - failed.length)];
      await expect.poll(() => courseDone.rowIds()).toEqual(shown.map((c) => c.id));
      for (const c of failed) {
        await expect(courseDone.row(c.id)).toHaveAttribute('data-state', 'fail');
      }
      for (const c of shown.slice(failed.length)) {
        await expect(courseDone.row(c.id)).toHaveAttribute('data-state', 'ok');
      }
      // The Практика mistake does not lower the Тест score of its chapter.
      const score = String(practiceOnly.plain.length);
      await expect(courseDone.row(practiceOnly.id)).toHaveAttribute('data-value', score);
      await expect(courseDone.row(practiceOnly.id)).toHaveAttribute('data-total', score);

      // 2. The segments and the toggle
      const bad = course.map((c) => failed.includes(c));
      await expect.poll(() => courseDone.badSegments()).toEqual(bad);
      await expect(courseDone.more).toHaveAttribute(
        'data-value',
        String(course.length - SUMMARY_ROWS),
      );
      const hidden = course.at(-2)!;
      await expect(courseDone.row(hidden.id)).toHaveCount(0);

      // 3. «Ще N» shows every row
      await courseDone.more.click();
      await expect.poll(() => courseDone.rowIds()).toEqual([...failed, ...clean].map((c) => c.id));
      await expect(courseDone.more).toHaveCount(0);

      // 4. The row of a chapter that was hidden opens its result
      await courseDone.row(hidden.id).click();
      await expect(page).toHaveURL(`course/playwright/${hidden.id}/result`);
      await expect(courseStep.result).toHaveAttribute('data-key', hidden.id);
    },
  );

  test(
    'more than six chapters with mistakes are all shown',
    { tag: '@REQ-CRS-07' },
    async ({ courseDone, api, course, user, signIn }) => {
      const failed = course.slice(1, 8);

      // 1. One wrong answer in each of seven chapters
      await importCourses(api, user.token, {
        playwright: withMistakes(courseRecord(course, Date.now()), failed.map(anyQuestion)),
      });
      await signIn(user);
      await courseDone.goto();
      await expect.poll(() => courseDone.rowIds()).toEqual(failed.map((c) => c.id));
      for (const c of failed) {
        await expect(courseDone.row(c.id)).toHaveAttribute('data-state', 'fail');
      }
      await expect(courseDone.more).toHaveAttribute(
        'data-value',
        String(course.length - failed.length),
      );
    },
  );

  test.describe('phone', () => {
    test.use({ device: 'phone', viewport: { width: 390, height: 844 } });

    test(
      'on a phone: the score is N/M, no tiles, the panel stands above the tab bar',
      { tag: '@REQ-CRS-07' },
      async ({ courseDone, shell, api, course, user, signIn }) => {
        await importCourses(api, user.token, {
          playwright: withMistakes(courseRecord(course, Date.now()), [
            chapterAt(course, 1).plain[0]!,
          ]),
        });
        await signIn(user);
        await courseDone.goto();
        const total = scoredTotal(course);
        await expect(courseDone.score).toContainText(`${total - 1}/${total}`);
        await expect(courseDone.stats).toHaveCount(0);
        await shell.expectAboveTabbar(courseDone.recall);
        expect(await shell.sidewaysScroll()).toBe(0);
      },
    );
  });
});
