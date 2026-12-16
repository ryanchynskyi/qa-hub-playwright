// spec: specs/phase2-resume.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import type { ApiClient } from '../../src/api/client';
import type { CourseRecord } from '../../src/api/schemas';
import { answerInCourse, chapterAt, courseRecord, importCourses } from '../../src/helpers/course';
import { readGuest, seedGuestCourses } from '../../src/helpers/guest-storage';
import { finishRun } from '../../src/helpers/runs';

const SECOND = 1_000;

function oneArticle(articleId: string, at: number): CourseRecord {
  return { questions: {}, cards: {}, articlesRead: { [articleId]: at } };
}

/** The first article of a chapter of the API course; `api-cs` is a stable content id. */
async function firstApiArticle(api: ApiClient): Promise<string> {
  return (await api.chapter('api-cs')).articles[0]!.id;
}

test.describe('CRS-12: Продовжити курс on the home', () => {
  test(
    'CC-1 the card names course, chapter and percent and leads to the next step',
    { tag: ['@REQ-CRS-12'] },
    async ({ page, api, user, course, signIn, dashboard }) => {
      // 1. Fresh user with chapters 1-2 done: the card offers chapter 3 and shows the percent
      await importCourses(api, user.token, {
        playwright: courseRecord(course.slice(0, 2), Date.now() - 60 * SECOND),
      });
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.continueCard).toHaveAttribute('data-key', 'playwright');
      await expect(dashboard.continueCard).toHaveAttribute('data-value', '3');
      await expect(dashboard.continueBar).toHaveAttribute(
        'data-value',
        String(Math.round((2 / course.length) * 100)),
      );
      const next = `/course/playwright/${chapterAt(course, 3).id}/article/1`;
      await expect(dashboard.continueGo).toHaveAttribute('href', next);

      // 2. Click continueGo
      await dashboard.continueGo.click();
      await expect(page).toHaveURL(next);
    },
  );

  test(
    'CC-2 of several started courses the newest activity wins',
    { tag: ['@REQ-CRS-12'] },
    async ({ api, user, course, signIn, dashboard }) => {
      // 1. Fresh user: an older read article in playwright, a newer one in api (second in the list)
      const now = Date.now();
      await importCourses(api, user.token, {
        playwright: oneArticle(chapterAt(course, 1).articles[0]!, now - 120 * SECOND),
        api: oneArticle(await firstApiArticle(api), now - 60 * SECOND),
      });
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.continueCard).toHaveAttribute('data-key', 'api');
    },
  );

  test(
    'CC-3 a finished course is skipped for the next started one',
    { tag: ['@REQ-CRS-12'] },
    async ({ api, user, course, signIn, dashboard }) => {
      // 1. Fresh user: playwright is finished AND the newest, api has one older read article
      const now = Date.now();
      await importCourses(api, user.token, {
        playwright: courseRecord(course, now - SECOND),
        api: oneArticle(await firstApiArticle(api), now - 120 * SECOND),
      });
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.continueCard).toHaveAttribute('data-key', 'api');
      await expect(dashboard.continueCard).toHaveAttribute('data-value', '1');
      // Its first article is read, so the next step is the second one.
      await expect(dashboard.continueGo).toHaveAttribute('href', '/course/api/api-cs/article/2');
    },
  );

  test(
    'CC-4 the card sits below the topics and the yellow block and above the add-date tile',
    { tag: ['@REQ-CRS-12'] },
    async ({ api, user, course, signIn, dashboard }) => {
      // 1. Fresh user with a started course and a finished quiz: all four blocks are shown
      await importCourses(api, user.token, {
        playwright: courseRecord(course.slice(0, 1), Date.now()),
      });
      await finishRun(api, user.token, 'sql', { right: 3, wrong: 2 });
      await signIn(user);
      await dashboard.goto();
      const { topics, cta, continueCard, addDate } = dashboard;
      for (const block of [topics, cta, continueCard, addDate]) await expect(block).toBeVisible();

      // 2. Order on the page: topics and the yellow block, then the card, then the add-date tile
      // (topics and the yellow block may stand side by side, so each is compared with the card).
      await expect(async () => {
        const [t, y, card, date] = await Promise.all(
          [topics, cta, continueCard, addDate].map((block) => block.boundingBox()),
        );
        expect(card!.y).toBeGreaterThanOrEqual(t!.y + t!.height);
        expect(card!.y).toBeGreaterThanOrEqual(y!.y + y!.height);
        expect(date!.y).toBeGreaterThanOrEqual(card!.y + card!.height);
      }).toPass({ timeout: 5_000 });
    },
  );

  test(
    'CC-5 the card is absent for a finished course and without course activity',
    { tag: ['@REQ-CRS-12'] },
    async ({ api, user, course, signIn, shell, dashboard }) => {
      // 1. Fresh user whose only course record is one skipped question: a skip is not activity
      const skipped = chapterAt(course, 1).plain[0]!;
      await importCourses(api, user.token, {
        playwright: {
          questions: { [skipped]: { lastResult: 0, skipped: true } },
          cards: {},
          articlesRead: {},
        },
      });
      await signIn(user);
      await dashboard.goto();
      await shell.expectSignedIn(user.email);
      await dashboard.expectNoContinue();

      // 2. The same user finishes the whole course. The import keeps the stored skip, so that one
      // question is answered in the course.
      await importCourses(api, user.token, { playwright: courseRecord(course, Date.now()) });
      await answerInCourse(api, user.token, skipped);
      await dashboard.reloadWithCourse('playwright');
      await shell.expectSignedIn(user.email);
      await dashboard.expectNoContinue();
    },
  );

  test(
    'CC-6 a guest is offered chapters 1-2 only',
    { tag: ['@REQ-CRS-12'] },
    async ({ page, course, kb, dashboard }) => {
      // 1. Guest with chapter 1 done: the card offers chapter 2
      const first = chapterAt(course, 1);
      await kb.gotoChapter('playwright', first.id);
      // The read of the opened article is the page's last write; a later one would undo the seeding.
      await expect
        .poll(async () => Object.keys((await readGuest(page))?.articlesRead ?? {}))
        .toEqual([first.articles[0]]);
      await seedGuestCourses(page, { playwright: courseRecord(course.slice(0, 1), Date.now()) });
      await dashboard.goto();
      await expect(dashboard.continueCard).toHaveAttribute('data-key', 'playwright');
      await expect(dashboard.continueCard).toHaveAttribute('data-value', '2');
      await expect(dashboard.continueGo).toHaveAttribute(
        'href',
        `/course/playwright/${chapterAt(course, 2).id}/article/1`,
      );

      // 2. Chapters 1-2 done: chapter 3 is never offered to a guest, although the course goes on
      const done = { playwright: courseRecord(course.slice(0, 2), Date.now()) };
      await seedGuestCourses(page, done);
      await dashboard.reloadWithCourse('playwright');
      expect((await readGuest(page))?.courses).toEqual(done);
      await dashboard.expectNoContinue();
    },
  );
});
