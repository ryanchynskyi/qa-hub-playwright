// spec: specs/phase3-courses.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { API_COURSE_CHAPTERS } from '../../src/helpers/course';
import { articleStep } from '../../src/pages/course-step-page';

test.describe('CRS-10 The API course', () => {
  test(
    'a guest sees h1, the listed chapter order, two open chapters and the sign-in box',
    { tag: '@REQ-CRS-10' },
    async ({ page, coursePage, courseStep, catalog }) => {
      // 1. Guest opens the API course
      await coursePage.goto('api');
      await expect(coursePage.title).toHaveText('API Testing');
      await expect(coursePage.guestBox).toBeVisible();
      await expect(coursePage.guestLogin).toBeVisible();
      await expect(coursePage.guestRegister).toBeVisible();

      // 2. The listed chapters in their order, and no other chapter of the topic
      const ids = new Set(catalog.chapters.map((c) => c.id));
      const expected = API_COURSE_CHAPTERS.filter((id) => ids.has(id));
      await expect.poll(() => coursePage.chapterIds()).toEqual(expected);
      const listed: readonly string[] = API_COURSE_CHAPTERS;
      const outside = catalog.chapters.filter((c) => c.topicId === 'api' && !listed.includes(c.id));
      expect(outside.length, 'an api chapter outside the course').toBeGreaterThan(0);
      await expect(coursePage.chapter(outside[0]!.id)).toHaveCount(0);

      // 3. Row 1 current, row 2 todo, the rest locked and without a toggle
      const [first, second, ...locked] = expected;
      await expect(coursePage.chapter(first!)).toHaveAttribute('data-state', 'current');
      await expect(coursePage.chapter(second!)).toHaveAttribute('data-state', 'todo');
      for (const id of locked) {
        await expect(coursePage.chapter(id)).toHaveAttribute('data-state', 'locked');
        await expect(coursePage.toggle(id)).toHaveCount(0);
      }

      // 4. The article of the third chapter shows the sign-in box instead
      const third = locked[0]!;
      await courseStep.gotoArticle(third, 1, 'api');
      await expect(courseStep.guestBox).toBeVisible();
      await expect(page).toHaveURL(`course/api/${third}/article/1`);
      await expect(courseStep.article).toHaveCount(0);
    },
  );

  test(
    'steps live under /course/api/<chapter>/…',
    { tag: '@REQ-CRS-10' },
    async ({ page, coursePage, courseStep, api }) => {
      const second = (await api.chapter('api-cs')).articles[1]!.id;

      // 1. The chip of article 2 opens it under /course/api
      await coursePage.goto('api');
      const chip = coursePage.step('api-cs', articleStep(second));
      await expect(chip).toBeVisible();
      await chip.click();
      await expect(page).toHaveURL('course/api/api-cs/article/2');
      await expect(courseStep.article).toHaveAttribute('data-key', second);

      // 2. «Далі» stays in the API course
      await expect(courseStep.next).toBeVisible();
      await courseStep.next.click();
      await expect(page).toHaveURL('course/api/api-cs/article/3');

      // 3. Back to the course page
      await courseStep.ctxBack.click();
      await expect(page).toHaveURL('course/api');
    },
  );

  test(
    'an unknown path and /done go to /course/api',
    { tag: '@REQ-CRS-10' },
    async ({ page, coursePage, courseDone }) => {
      // 1. Guest opens /course/api/done
      await courseDone.goto('api');
      await expect(coursePage.title).toHaveText('API Testing');
      await expect(page).toHaveURL('course/api');

      // 2. Unknown page, step and article
      const unknown = [
        'course/api/no-such-page',
        'course/api/api-cs/no-such-step',
        'course/api/api-cs/article/99',
      ];
      for (const path of unknown) {
        await page.goto(path);
        await expect(coursePage.title).toHaveText('API Testing');
        await expect(page).toHaveURL('course/api');
      }
    },
  );

  test(
    'the API course keeps its own record, apart from KB / quiz and the Playwright course',
    { tag: '@REQ-CRS-10' },
    async ({ coursePage, courseStep, courses, shell, api, catalog, user, signIn }) => {
      const articleId = (await api.chapter('api-cs')).articles[0]!.id;
      const questionId = catalog.questions.find((q) => q.chapterId === 'api-cs')!.id;

      // 1. A KB read and a plain answer do not count in the course
      await api.readArticle(user.token, articleId);
      await api.checkAnswer(questionId, await api.correctIndex(questionId), user.token);
      await signIn(user);
      await coursePage.goto('api');
      // the XP of the two says that the account's progress is in: a guest's view looks the same
      await expect.poll(() => shell.totalXp()).toBeGreaterThan(0);
      const chip = coursePage.step('api-cs', articleStep(articleId));
      await expect(chip).toHaveAttribute('data-state', 'current');
      await expect(coursePage.progress).toHaveAttribute('data-value', '0');
      await expect(coursePage.panelCta).toHaveAttribute('data-state', 'start');

      // 2. Reading the article inside the course counts
      await chip.click();
      await expect(courseStep.article).toBeVisible();
      await expect
        .poll(async () => (await api.progress(user.token)).courses.api?.articlesRead)
        .toHaveProperty([articleId]);
      await coursePage.goto('api');
      await expect(chip).toHaveAttribute('data-state', 'done');
      await expect(coursePage.panelCta).toHaveAttribute('data-state', 'continue');

      // 3. The catalog: only the API course is started
      await courses.goto();
      await expect(courses.cta('api')).toHaveAttribute('data-state', 'continue');
      await expect(courses.cta('playwright')).toHaveAttribute('data-state', 'start');
      await expect(courses.progress('playwright')).toHaveAttribute('data-value', '0');
    },
  );
});
