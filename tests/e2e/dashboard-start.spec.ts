import { expect, test } from '../../src/fixtures';
import { localDate } from '../../src/helpers/data';
import { interviewOver } from '../../src/helpers/interview';
import { finishRun, singleSectionTopics } from '../../src/helpers/runs';

// spec: specs/phase2-dashboard.md
// seed: tests/seed.spec.ts

test.describe('GEN-17 start checklist', () => {
  test(
    'a guest newcomer sees the checklist with three open steps and the start action',
    { tag: ['@REQ-GEN-17'] },
    async ({ dashboard }) => {
      // 1. As a guest on the default seed open /dash
      await dashboard.goto();
      await expect(dashboard.title).toBeVisible();
      await expect(dashboard.start).toHaveAttribute('data-value', '0');
      await expect(dashboard.startCount).toHaveText(/0\D+3/);

      // 2. Read the three steps
      const steps = [
        ['quiz', '/quiz?pick=1'],
        ['topics', '/dash?focus=edit'],
        ['date', '/profile/interview'],
      ] as const;
      await expect(dashboard.startSteps).toHaveCount(steps.length);
      for (const [i, [key, href]] of steps.entries()) {
        await expect(dashboard.startSteps.nth(i)).toHaveAttribute('data-key', key);
        await expect(dashboard.startStep(key)).toHaveAttribute('data-state', 'todo');
        await expect(dashboard.startStep(key)).toHaveAttribute('href', href);
      }

      // 3. Read the start action
      await expect(dashboard.cta).toHaveAttribute('data-state', 'start');
      await expect(dashboard.ctaGo).toHaveAttribute('href', '/quiz?pick=1');

      // 4. The statistics are absent (the checklist above is the anchor)
      for (const block of [
        dashboard.readiness,
        dashboard.accuracy,
        dashboard.practiceDays,
        dashboard.topics,
      ]) {
        await expect(block).toHaveCount(0);
      }
    },
  );

  test(
    'an account newcomer sees the checklist, no add-date tile, and the quiz step opens the section picker',
    { tag: ['@REQ-GEN-17'] },
    async ({ authedPage, catalog, dashboard, quiz }) => {
      // 1. A fresh account opens /dash
      await dashboard.goto();
      await expect(dashboard.start).toHaveAttribute('data-value', '0');
      await expect(dashboard.startCount).toHaveText(/0\D+3/);
      await expect(dashboard.cta).toHaveAttribute('data-state', 'start');
      await expect(dashboard.ctaGo).toHaveAttribute('href', '/quiz?pick=1');

      // 2. The date step asks for the date, so the tile and the date row are absent
      await expect(dashboard.addDate).toHaveCount(0);
      await expect(dashboard.dateRow).toHaveCount(0);

      // 3. Click the quiz step
      await dashboard.startStep('quiz').click();
      await expect(authedPage).toHaveURL(/\/quiz\?pick=1$/);
      await expect(quiz.section(catalog.sections[0]!.id)).toBeVisible();
    },
  );

  test(
    'a saved interview ticks the date step and puts the plan action in the checklist',
    { tag: ['@REQ-GEN-17'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      // 1. An interview in 3 days over a topic that is not the first, no quiz finished
      const { topicId } = singleSectionTopics(catalog)[0]!;
      await interviewOver(api, user.token, catalog, topicId);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.start).toHaveAttribute('data-value', '1');
      await expect(dashboard.startCount).toHaveText(/1\D+3/);
      await expect(dashboard.startStep('date')).toHaveAttribute('data-state', 'done');
      await expect(dashboard.startStep('quiz')).toHaveAttribute('data-state', 'todo');
      await expect(dashboard.startStep('topics')).toHaveAttribute('data-state', 'todo');

      // 2. The plan blocks show, the statistics do not
      await expect(dashboard.dateRow).toHaveAttribute('data-value', '3');
      await expect(dashboard.cta).toHaveAttribute('data-state', 'plan');
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/plan/day?d=${localDate(0)}`);
      await expect(dashboard.readiness).toHaveCount(0);
    },
  );

  test(
    'a saved focus ticks the topics step (account)',
    { tag: ['@REQ-GEN-17'] },
    async ({ authedPage, catalog, dashboard, focus }) => {
      const { topicId, sectionId } = singleSectionTopics(catalog)[0]!;

      // 1. Open the topics step, pick a topic that is not the first, a level, save
      await expect(dashboard.start).toHaveAttribute('data-value', '0');
      await expect(dashboard.startStep('topics')).toHaveAttribute('data-state', 'todo');
      await dashboard.startStep('topics').click();
      await expect(authedPage).toHaveURL(/\/dash\?focus=edit$/);
      await focus.toLevelStep(topicId);
      await focus.save.click();
      await expect(dashboard.start).toHaveAttribute('data-value', '1');
      await expect(dashboard.startStep('topics')).toHaveAttribute('data-state', 'done');

      // 2. The quiz step and the action lead to the first section of the topic
      const href = `/quiz/${sectionId}?quick=1`;
      await expect(dashboard.startStep('quiz')).toHaveAttribute('href', href);
      await expect(dashboard.startStep('quiz')).toHaveAttribute('data-state', 'todo');
      await expect(dashboard.cta).toHaveAttribute('data-state', 'start');
      await expect(dashboard.ctaGo).toHaveAttribute('href', href);
    },
  );

  test(
    'answers without a finished quiz keep the checklist; the finished quiz replaces it',
    { tag: ['@REQ-GEN-17'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      // 1. Three answers of one section, no finish
      const { sectionId } = singleSectionTopics(catalog)[0]!;
      const ids = (await api.questions(sectionId)).slice(0, 3).map((q) => q.id);
      for (const id of ids) await api.checkAnswer(id, 0, user.token);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.start).toHaveAttribute('data-value', '0');
      await expect(dashboard.readiness).toHaveCount(0);

      // 2. Finish the quiz and reload
      await api.finishQuiz(user.token, sectionId, ids);
      await dashboard.goto();
      await expect(dashboard.readiness).toBeVisible();
      await expect(dashboard.start).toHaveCount(0);
      await expect(dashboard.title).toContainText(user.displayName);
      await expect(dashboard.cta).toHaveAttribute('data-state', 'weak');
    },
  );

  test(
    'a finished plan day replaces the checklist; a started but unfinished round does not',
    { tag: ['@REQ-GEN-17'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      const today = localDate(0);

      // 1. An interview, today's round started and answered, not finished
      const { topicId } = singleSectionTopics(catalog)[0]!;
      await interviewOver(api, user.token, catalog, topicId);
      const { questionIds } = await api.startPlanDay(user.token, today);
      for (const id of questionIds) {
        await api.checkAnswer(id, await api.correctIndex(id), user.token);
      }
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.start).toHaveAttribute('data-value', '1');
      await expect(dashboard.cta).toHaveAttribute('data-state', 'plan');

      // 2. Finish the day and reload: its answers fill the statistics
      await api.finishPlanDay(user.token, today);
      await dashboard.goto();
      await expect(dashboard.readiness).toBeVisible();
      await expect(dashboard.start).toHaveCount(0);
      await expect(dashboard.accuracy).toHaveAttribute('data-value', '100');
      await expect(dashboard.practiceDays).toHaveAttribute('data-value', '1');
      await expect(dashboard.topics).toHaveAttribute('data-value', '1');
      expect(await dashboard.topicTable()).toEqual([[topicId, 100, false]]);
      await expect(dashboard.day(today)).toHaveAttribute('data-state', 'done');
      await expect(dashboard.cta).toHaveAttribute('data-state', 'weak');
    },
  );

  test(
    'a guest: a finished quiz replaces the checklist',
    { tag: ['@REQ-GEN-17'] },
    async ({ api, catalog, dashboard, quiz }) => {
      // 1. The checklist, then one section played through the quiz
      const { sectionId } = catalog.questions[0]!;
      await dashboard.goto();
      await expect(dashboard.start).toBeVisible();
      await quiz.goto(sectionId);
      await quiz.startRun();
      await quiz.answerCorrectly(api);
      await quiz.finishRun();

      // 2. Open /dash again
      await dashboard.goto();
      await expect(dashboard.readiness).toBeVisible();
      await expect(dashboard.start).toHaveCount(0);
    },
  );

  test.describe('a new visitor', () => {
    test.use({ visitor: 'new' });

    test(
      'the topics step scrolls to the focus setup and focuses its heading',
      { tag: ['@REQ-GEN-17'] },
      async ({ authedPage, user, api, catalog, dashboard, focus }) => {
        // 1. An account with one answer and no focus decision opens /dash
        await api.checkAnswer(catalog.questions[0]!.id, 0, user.token);
        await dashboard.goto();
        await expect(dashboard.start).toBeVisible();
        await expect(focus.setup).toBeVisible();
        const ctaBox = await dashboard.cta.boundingBox();
        const setupBox = await focus.setup.boundingBox();
        expect(setupBox!.y).toBeGreaterThanOrEqual(ctaBox!.y + ctaBox!.height);
        await expect(focus.setup).not.toBeInViewport({ ratio: 1 });

        // 2. Click the topics step
        await dashboard.startStep('topics').click();
        await expect(authedPage).toHaveURL(/\/dash\?focus=edit$/);
        await expect(focus.setup).toBeInViewport({ ratio: 1 });
        await expect(focus.heading).toBeFocused();
      },
    );

    test(
      'after the first quiz the focus setup sits below the title and the action, which is on the first screen',
      { tag: ['@REQ-GEN-17', '@responsive'] },
      async ({ signIn, user, api, catalog, dashboard, focus }) => {
        const { sectionId } = singleSectionTopics(catalog)[0]!;
        await finishRun(api, user.token, sectionId, { right: 3, wrong: 2 });
        await signIn(user);
        await dashboard.goto();
        await expect(dashboard.readiness).toBeVisible();
        await expect(focus.setup).toBeVisible();
        await expect(dashboard.ctaGo).toBeInViewport({ ratio: 1 });
        const titleBox = await dashboard.title.boundingBox();
        const ctaBox = await dashboard.cta.boundingBox();
        const setupBox = await focus.setup.boundingBox();
        expect(ctaBox!.y).toBeGreaterThan(titleBox!.y);
        expect(setupBox!.y).toBeGreaterThanOrEqual(ctaBox!.y + ctaBox!.height);
      },
    );
  });
});
