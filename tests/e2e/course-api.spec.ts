// spec: specs/phase3-courses.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { answerInCourse, API_COURSE_CHAPTERS } from '../../src/helpers/course';
import { attrs } from '../../src/helpers/locators';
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

      // 1. The panel CTA and the chip of article 2 lead under /course/api
      await coursePage.goto('api');
      await expect(coursePage.panelCta).toHaveAttribute('href', '/course/api/api-cs/article/1');
      const chip = coursePage.step('api-cs', articleStep(second));
      await expect(chip).toBeVisible();
      await chip.click();
      await expect(page).toHaveURL('course/api/api-cs/article/2');
      await expect(courseStep.article).toHaveAttribute('data-key', second);
      // every outline item and «Назад» stay in the chapter of the API course
      const hrefs = await attrs(courseStep.outlineItems, 'href');
      expect(hrefs.length, 'outline items').toBeGreaterThan(2);
      for (const href of hrefs) expect(href).toMatch(/^\/course\/api\/api-cs\/[a-z]+(\/\d+)?$/);
      await expect(courseStep.back).toHaveAttribute('href', '/course/api/api-cs/article/1');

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

  test(
    'Тест and Картки of the API course record to it and leave to its own steps',
    { tag: '@REQ-CRS-10' },
    async ({ page, courseStep, quiz, recall, api, catalog, user, signIn }) => {
      // the app's order: catalog order, questions with code make Практика, the rest Тест
      const withCode = new Set(
        (await api.questions('api')).filter((q) => q.code !== '').map((q) => q.id),
      );
      const plain = catalog.questions
        .filter((q) => q.chapterId === 'api-cs' && !withCode.has(q.id))
        .map((q) => q.id);
      const cards = catalog.recallCards.filter((c) => c.chapterId === 'api-cs').map((c) => c.id);
      const [lastQuestion, lastCard] = [plain.at(-1)!, cards.at(-1)!];
      // all but the last of each are done inside the API course, so the steps open at the last one
      for (const id of plain.slice(0, -1)) await answerInCourse(api, user.token, id, 'api');
      for (const id of cards.slice(0, -1)) await api.rateCard(user.token, id, 5, 'api');
      await signIn(user);

      // 1. The last Тест question, answered in the UI, lands in the API course's record
      await courseStep.gotoStep('api-cs', 'test', 'api');
      await expect(quiz.question).toHaveAttribute('data-key', lastQuestion);
      await expect(courseStep.finish).toHaveAttribute('href', '/course/api/api-cs/result');
      await quiz.answerCorrectly(api);
      await expect
        .poll(async () => (await api.progress(user.token)).courses.api?.questions)
        .toHaveProperty([lastQuestion]);

      // 2. Leaving the Тест goes to the Картки of the same chapter
      await quiz.next.click();
      await expect(page).toHaveURL('course/api/api-cs/cards');

      // 3. The last card, rated in the UI, lands in the record and leads to the chapter result
      await expect(recall.card).toHaveAttribute('data-key', lastCard);
      await recall.showAnswer();
      await recall.rate(5).click();
      await expect(page).toHaveURL('course/api/api-cs/result');
      await expect
        .poll(async () => (await api.progress(user.token)).courses.api?.cards)
        .toHaveProperty([lastCard]);

      // 4. The result's buttons stay in the API course (articles unread: the yellow one opens the first)
      await expect(courseStep.next).toHaveAttribute('href', '/course/api/api-cs/article/1');
      await expect(courseStep.summaryLink).toHaveAttribute('href', '/course/api/done');
    },
  );
});
