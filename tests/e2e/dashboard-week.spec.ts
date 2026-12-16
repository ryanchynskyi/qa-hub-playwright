import type { Catalog } from '../../src/api/schemas';
import { expect, test } from '../../src/fixtures';
import { finishRun, importRuns, singleSectionTopics } from '../../src/helpers/runs';

// spec: specs/phase2-dashboard.md
// seed: tests/seed.spec.ts

/** The i-th topic with a single quiz section, never the catalog's first topic. */
const topic = (catalog: Catalog, i: number) => singleSectionTopics(catalog)[i]!;

test.describe('PROG-15 the week on the home', () => {
  test(
    'accuracy and practice days count the last 7 local days: a run 6 days ago is in, 7 days ago is out',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      // 1. Runs at -6, -3, -2 and one outside the window at -7
      await importRuns(api, user.token, [
        { sectionId: topic(catalog, 0).sectionId, daysAgo: 6, n: 10, y: 6 },
        { sectionId: topic(catalog, 1).sectionId, daysAgo: 3, n: 5, y: 4 },
        { sectionId: topic(catalog, 2).sectionId, daysAgo: 2, n: 4, y: 0 },
        { sectionId: topic(catalog, 0).sectionId, daysAgo: 7, n: 5, y: 5 },
      ]);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.title).toContainText(user.displayName);
      // 10 right of 19 answers in the window is 53; with the run at -7 it would be 63
      await expect(dashboard.accuracy).toHaveAttribute('data-value', '53');
      // the days -6, -3 and -2; the run at -7 would make 4
      await expect(dashboard.practiceDays).toHaveAttribute('data-value', '3');

      // 2. The tiles show the numbers and lead to /stats
      await expect(dashboard.accuracy).toHaveText(/53\s?%/);
      await expect(dashboard.accuracy).toHaveAttribute('href', '/stats');
      await expect(dashboard.practiceDays).toHaveText(/3\D+7/);
      await expect(dashboard.practiceDays).toHaveAttribute('href', '/stats');
    },
  );

  test(
    'only runs older than 7 days: no accuracy and 0 days, the topic rows still show',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      const { topicId, sectionId } = topic(catalog, 0);

      // 1. One run 8 days ago
      await importRuns(api, user.token, [{ sectionId, daysAgo: 8, n: 5, y: 5 }]);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.readiness).toBeVisible();
      await expect(dashboard.start).toHaveCount(0);
      await expect(dashboard.accuracy).toHaveAttribute('data-value', '');
      await expect(dashboard.accuracy).toHaveText(/—/);
      await expect(dashboard.practiceDays).toHaveAttribute('data-value', '0');

      // 2. The 14-day topics block still has the run
      await expect(dashboard.topics).toHaveAttribute('data-value', '1');
      expect(await dashboard.topicTable()).toEqual([[topicId, 100, false]]);
    },
  );

  test(
    'a day with XP and no finished quiz counts as a practice day',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      // 1. A run 3 days ago, one right answer today, no finish
      await importRuns(api, user.token, [
        { sectionId: topic(catalog, 0).sectionId, daysAgo: 3, n: 5, y: 4 },
      ]);
      const [question] = await api.questions(topic(catalog, 1).sectionId);
      await api.checkAnswer(question!.id, await api.correctIndex(question!.id), user.token);
      await signIn(user);
      await dashboard.goto();
      // the run day and the XP day; without the XP day it would be 1
      await expect(dashboard.practiceDays).toHaveAttribute('data-value', '2');

      // 2. The answer outside a run is not in the accuracy (4 of 5)
      await expect(dashboard.accuracy).toHaveAttribute('data-value', '80');
    },
  );

  test(
    'topic rows use the last 14 days: 13 days ago is in, 14 is out; 4 answers no row, 5 a row',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      const [t1, t2, t3, t4] = [1, 2, 0, 3].map((i) => topic(catalog, i));

      // 1. T1 in (5 answers), T2 out (4 answers), T3 at -13 in, T4 at -14 out
      await importRuns(api, user.token, [
        { sectionId: t1!.sectionId, daysAgo: 3, n: 5, y: 4 },
        { sectionId: t2!.sectionId, daysAgo: 2, n: 4, y: 0 },
        { sectionId: t3!.sectionId, daysAgo: 13, n: 5, y: 1 },
        { sectionId: t4!.sectionId, daysAgo: 14, n: 5, y: 0 },
      ]);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.topics).toHaveAttribute('data-value', '2');

      // 2. Strongest first; only the last row is weak
      expect(await dashboard.topicTable()).toEqual([
        [t1!.topicId, 80, false],
        [t3!.topicId, 20, true],
      ]);
    },
  );

  test(
    'six qualifying topics: only the five weakest, strongest first, the weakest last and weak',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      // topic index and percent; the order of the rows is neither the catalog's nor its reverse
      const runs = [
        [3, 90],
        [1, 80],
        [4, 75],
        [0, 70],
        [5, 69],
        [2, 60],
      ] as const;

      // 1. Six topics at -1 with 100 answers each
      await importRuns(
        api,
        user.token,
        runs.map(([i, y]) => ({ sectionId: topic(catalog, i).sectionId, daysAgo: 1, n: 100, y })),
      );
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.topics).toHaveAttribute('data-value', '5');

      // 2. The 90 % topic has no row; the rest go strongest first, the last one is weak
      expect(await dashboard.topicTable()).toEqual([
        [topic(catalog, 1).topicId, 80, false],
        [topic(catalog, 4).topicId, 75, false],
        [topic(catalog, 0).topicId, 70, false],
        [topic(catalog, 5).topicId, 69, false],
        [topic(catalog, 2).topicId, 60, true],
      ]);
      // The row shows its own percent, not the week's (74)
      await expect(dashboard.topicRows.first()).toContainText(/80\s?%/);
    },
  );

  for (const { y, weak } of [
    { y: 69, weak: true },
    { y: 70, weak: false },
  ]) {
    test(
      `the last row is weak only below 70: ${y} of 100`,
      { tag: ['@REQ-PROG-15'] },
      async ({ signIn, user, api, catalog, dashboard }) => {
        // 1. The weakest topic, and a 85 % and a 90 % topic for contrast
        await importRuns(api, user.token, [
          { sectionId: topic(catalog, 2).sectionId, daysAgo: 1, n: 100, y: 90 },
          { sectionId: topic(catalog, 0).sectionId, daysAgo: 1, n: 100, y: 85 },
          { sectionId: topic(catalog, 1).sectionId, daysAgo: 1, n: 100, y },
        ]);
        await signIn(user);
        await dashboard.goto();
        await expect(dashboard.topics).toHaveAttribute('data-value', '3');
        expect(await dashboard.topicTable()).toEqual([
          [topic(catalog, 2).topicId, 90, false],
          [topic(catalog, 0).topicId, 85, false],
          [topic(catalog, 1).topicId, y, weak],
        ]);

        // 2. The action does not depend on the flag
        await expect(dashboard.cta).toHaveAttribute('data-state', 'weak');
        await expect(dashboard.ctaGo).toHaveAttribute(
          'href',
          `/quiz/${topic(catalog, 1).sectionId}?quick=1`,
        );
      },
    );
  }

  test(
    'the weak action starts the weakest section of the weakest topic',
    { tag: ['@REQ-PROG-15'] },
    async ({ page, signIn, user, api, catalog, dashboard, quiz }) => {
      // a topic with two sections that is not the catalog's first
      const sections = catalog.topics
        .slice(1)
        .map((t) => catalog.sections.filter((s) => s.topicId === t.id))
        .find((s) => s.length > 1)!;
      const first = sections[0]!;
      const second = sections[1]!;

      // 1. The topic is at 50 % (80 % and 20 % by section), the others 70-90 %
      await importRuns(api, user.token, [
        { sectionId: first.id, daysAgo: 3, n: 10, y: 8 },
        { sectionId: second.id, daysAgo: 3, n: 10, y: 2 },
        { sectionId: topic(catalog, 1).sectionId, daysAgo: 3, n: 100, y: 90 },
        { sectionId: topic(catalog, 0).sectionId, daysAgo: 3, n: 100, y: 80 },
        { sectionId: topic(catalog, 2).sectionId, daysAgo: 3, n: 100, y: 70 },
      ]);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.topics).toHaveAttribute('data-value', '4');
      expect(await dashboard.topicTable()).toEqual([
        [topic(catalog, 1).topicId, 90, false],
        [topic(catalog, 0).topicId, 80, false],
        [topic(catalog, 2).topicId, 70, false],
        [first.topicId, 50, true],
      ]);
      await expect(dashboard.cta).toHaveAttribute('data-state', 'weak');
      await expect(dashboard.cta).toContainText(second.name);
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/quiz/${second.id}?quick=1`);

      // 2. The action opens the quiz of the second section
      await dashboard.ctaGo.click();
      await expect(page).toHaveURL(new RegExp(`/quiz/${second.id}(\\?|$)`));
      await expect(quiz.question).toBeVisible();
    },
  );

  test(
    'the weak action with no qualifying topic still leads to a quiz',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard }) => {
      // 1. One run of 4 answers: no topic row
      await importRuns(api, user.token, [
        { sectionId: topic(catalog, 0).sectionId, daysAgo: 1, n: 4, y: 2 },
      ]);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.readiness).toBeVisible();
      await expect(dashboard.topics).toHaveAttribute('data-value', '0');
      await expect(dashboard.topics).toContainText(
        "Розв'яжи щонайменше 5 питань теми, щоб побачити точність.",
      );
      await expect(dashboard.topicRows).toHaveCount(0);
      await expect(dashboard.cta).toHaveAttribute('data-state', 'weak');
      await expect(dashboard.ctaGo).toHaveAttribute('href', /^\/quiz\/[^/?]+\?quick=1$/);
    },
  );

  test(
    'the why-panel opens from the readiness block with the counts of the answers',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard, whyPanel }) => {
      const { topicId, sectionId } = topic(catalog, 0);
      const answered = 5;

      // 1. 3 right and 2 wrong answers in one topic, the run finished; the panel is closed
      await finishRun(api, user.token, sectionId, { right: 3, wrong: 2 });
      await signIn(user);
      await dashboard.goto();
      await expect(whyPanel.open).toHaveAttribute('aria-expanded', 'false');
      await expect(whyPanel.root).toHaveCount(0);
      await whyPanel.show();
      await expect(whyPanel.open).toHaveAttribute('aria-expanded', 'true');
      await expect(whyPanel.formula).toBeVisible();

      // 2. The counters
      await expect(whyPanel.correct).toHaveAttribute('data-value', '3');
      await expect(whyPanel.wrong).toHaveAttribute('data-value', '2');
      await expect(whyPanel.total).toHaveAttribute('data-value', String(catalog.questions.length));
      await expect(whyPanel.unseen).toHaveAttribute(
        'data-value',
        String(catalog.questions.length - answered),
      );

      // 3. One row per topic: the answered one is tested, all others untested
      await expect(whyPanel.topics).toHaveCount(catalog.topics.length);
      await expect(whyPanel.topics.first()).toHaveAttribute('data-key', topicId);
      await expect(whyPanel.topics.first()).toHaveAttribute('data-state', 'tested');
      for (let i = 1; i < catalog.topics.length; i++) {
        await expect(whyPanel.topics.nth(i)).toHaveAttribute('data-state', 'untested');
      }
    },
  );

  test(
    'the why-panel lists tested topics weakest first and untested ones last',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard, whyPanel }) => {
      const strong = topic(catalog, 0);
      const weakest = topic(catalog, 2);

      // 1. 12 right answers in one topic, 2 right in a later one; the panel
      await finishRun(api, user.token, strong.sectionId, { right: 12, wrong: 0 });
      await finishRun(api, user.token, weakest.sectionId, { right: 2, wrong: 0 });
      await signIn(user);
      await dashboard.goto();
      await whyPanel.show();
      await expect(whyPanel.topics).toHaveCount(catalog.topics.length);

      // 2. The weaker topic is first although the catalog lists it after the other
      await expect(whyPanel.topics.nth(0)).toHaveAttribute('data-key', weakest.topicId);
      await expect(whyPanel.topics.nth(1)).toHaveAttribute('data-key', strong.topicId);
      const weakValue = Number(await whyPanel.topics.nth(0).getAttribute('data-value'));
      const strongValue = Number(await whyPanel.topics.nth(1).getAttribute('data-value'));
      expect(weakValue).toBeLessThan(strongValue);
      for (const [i, state] of [
        'tested',
        'tested',
        ...Array<string>(catalog.topics.length - 2).fill('untested'),
      ].entries()) {
        await expect(whyPanel.topics.nth(i)).toHaveAttribute('data-state', state);
      }
    },
  );

  test(
    'the why-panel closes by button, Escape and scrim; the focus returns to the block',
    { tag: ['@REQ-PROG-15'] },
    async ({ page, signIn, user, api, catalog, dashboard, whyPanel }) => {
      await finishRun(api, user.token, topic(catalog, 0).sectionId, { right: 3, wrong: 2 });
      await signIn(user);
      await dashboard.goto();

      // 1. Open, close by the button
      await whyPanel.show();
      await whyPanel.close.click();
      await expect(whyPanel.root).toHaveCount(0);
      await expect(whyPanel.open).toHaveAttribute('aria-expanded', 'false');

      // 2. Open again, Escape
      await whyPanel.show();
      await page.keyboard.press('Escape');
      await expect(whyPanel.root).toHaveCount(0);
      await expect(whyPanel.open).toBeFocused();

      // 3. Open again, click the scrim
      await whyPanel.show();
      await whyPanel.clickScrim();
      await expect(whyPanel.root).toHaveCount(0);
    },
  );

  test(
    'the tiles and the topics block lead to /stats',
    { tag: ['@REQ-PROG-15'] },
    async ({ page, signIn, user, api, catalog, dashboard }) => {
      // 1. A finished quiz of 5 answers: the tiles and a topic row show
      await finishRun(api, user.token, topic(catalog, 0).sectionId, { right: 3, wrong: 2 });
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.topicRows).toHaveCount(1);

      // 2. Each of the four links opens /stats and goes back to the home
      for (const link of [
        dashboard.accuracy,
        dashboard.practiceDays,
        dashboard.topics,
        dashboard.statsLink,
      ]) {
        await link.click();
        await expect(page).toHaveURL(/\/stats$/);
        await page.goBack();
        await expect(dashboard.root).toBeVisible();
      }
    },
  );

  test(
    'a saved focus limits the topic rows, the action and the why-panel to its topics',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard, focus, whyPanel }) => {
      const strong = topic(catalog, 1);
      const weakest = topic(catalog, 0);

      // 1. Two topics at -1, 80 % and 30 %: both rows, the weak one last, the action on it
      await importRuns(api, user.token, [
        { sectionId: strong.sectionId, daysAgo: 1, n: 100, y: 80 },
        { sectionId: weakest.sectionId, daysAgo: 1, n: 100, y: 30 },
      ]);
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.topics).toHaveAttribute('data-value', '2');
      expect(await dashboard.topicTable()).toEqual([
        [strong.topicId, 80, false],
        [weakest.topicId, 30, true],
      ]);
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/quiz/${weakest.sectionId}?quick=1`);

      // 2. Save a focus of the strong topic only (no reload: the fixture resets the focus on load)
      await focus.setupOpen.click();
      await focus.toLevelStep(strong.topicId);
      await focus.save.click();
      await expect(dashboard.topics).toHaveAttribute('data-value', '1');
      expect(await dashboard.topicTable()).toEqual([[strong.topicId, 80, false]]);
      await expect(dashboard.ctaGo).toHaveAttribute('href', `/quiz/${strong.sectionId}?quick=1`);

      // 3. The why-panel lists the focus topic only
      await whyPanel.show();
      await expect(whyPanel.topics).toHaveCount(1);
      await expect(whyPanel.topics.first()).toHaveAttribute('data-key', strong.topicId);
    },
  );

  test(
    'the readiness number averages all topics; a focus counts only its topic up to its level',
    { tag: ['@REQ-PROG-15'] },
    async ({ signIn, user, api, catalog, dashboard, focus, whyPanel }) => {
      const questionsOf = (id: string) => catalog.questions.filter((q) => q.sectionId === id);
      // A small topic needs fewer answers for a number above 0 over the whole catalog. Of the first
      // ones: the focus setup folds the topics after the tenth.
      const { topicId, sectionId } = singleSectionTopics(catalog)
        .slice(0, 6)
        .sort((a, b) => questionsOf(a.sectionId).length - questionsOf(b.sectionId).length)[0]!;
      const all = questionsOf(sectionId);
      const upToMiddle = all.filter((q) => q.level !== 'senior');
      const right = Math.ceil(all.length * 0.6);
      const answered = (await api.questions(sectionId)).slice(0, right).map((q) => q.id);
      const rightUpToMiddle = upToMiddle.filter((q) => answered.includes(q.id)).length;

      // 1. Only right answers. Half of a topic is the quiz, half is Recall (nothing rated here)
      await finishRun(api, user.token, sectionId, { right, wrong: 0 });
      await signIn(user);
      await dashboard.goto();
      const overAll = Math.round((50 * right) / all.length / catalog.topics.length);
      expect(overAll).toBeGreaterThan(0);
      await expect(dashboard.readiness).toHaveAttribute('data-value', String(overAll));
      await expect(dashboard.readinessNumber).toHaveText(String(overAll));

      // 2. A focus on that topic, level middle: the number and the panel count only its questions
      await focus.setupOpen.click();
      await focus.toLevelStep(topicId);
      await focus.level('middle').click();
      await focus.save.click();
      const inFocus = String(Math.round((50 * rightUpToMiddle) / upToMiddle.length));
      await expect(dashboard.readinessNumber).toHaveText(inFocus);
      await whyPanel.show();
      await expect(whyPanel.root).toHaveAttribute('data-value', inFocus);
      await expect(whyPanel.total).toHaveAttribute('data-value', String(upToMiddle.length));
    },
  );
});
