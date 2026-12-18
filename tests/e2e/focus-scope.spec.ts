// spec: specs/phase3-landing.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { attrs, numberValue } from '../../src/helpers/locators';
import { finishRun, singleSectionTopics } from '../../src/helpers/runs';
import { seedFocus } from '../../src/helpers/storage';

test.describe('GEN-13 Home, quiz setup and Recall by focus scope', () => {
  test.use({ visitor: 'new' });

  test(
    '«Усі теми» widens the home rows, label and readiness, and back',
    { tag: ['@REQ-GEN-13'] },
    async ({ page, api, catalog, user, signIn, dashboard, profile }) => {
      // 1. Real runs in two topics, the focus on the first one
      const size = (sectionId: string) =>
        catalog.questions.filter((q) => q.sectionId === sectionId).length;
      const [a, b] = singleSectionTopics(catalog).sort(
        (x, y) => size(x.sectionId) - size(y.sectionId),
      );
      await finishRun(api, user.token, a!.sectionId, {
        right: Math.round(size(a!.sectionId) * 0.6),
        wrong: 0,
      });
      await finishRun(api, user.token, b!.sectionId, { right: 5, wrong: 0 });
      await seedFocus(page, { topics: [a!.topicId], level: 'senior' });
      await signIn(user);
      await dashboard.goto();
      await expect(dashboard.topicRows).toHaveCount(1);
      await expect(dashboard.topicRows).toHaveAttribute('data-key', a!.topicId);
      await expect(dashboard.topics).toContainText('по темах фокусу');
      await expect.poll(() => numberValue(dashboard.readiness)).toBeGreaterThan(0);
      const focused = await numberValue(dashboard.readiness);

      // 2. Turn on «Усі теми» on the profile
      await profile.chooseScope('all');

      // 3. The home shows both topics and a lower readiness
      await dashboard.goto();
      await expect(dashboard.topicRows).toHaveCount(2);
      expect((await attrs(dashboard.topicRows, 'data-key')).sort()).toEqual(
        [a!.topicId, b!.topicId].sort(),
      );
      await expect(dashboard.topics).toContainText('по темах ·');
      await expect(dashboard.topics).not.toContainText('фокусу');
      await expect.poll(() => numberValue(dashboard.readiness)).toBeLessThan(focused);

      // 4. Back to «Мій фокус»
      await profile.chooseScope('focus');
      await dashboard.goto();
      await expect(dashboard.topicRows).toHaveCount(1);
      await expect(dashboard.topicRows).toHaveAttribute('data-key', a!.topicId);
      await expect(dashboard.readiness).toHaveAttribute('data-value', String(focused));
    },
  );

  test(
    'the scope switch widens the quiz setup and Recall, and back',
    { tag: ['@REQ-GEN-13'] },
    async ({ page, catalog, quiz, recall, profile }) => {
      // 1. A guest with a focus on topic A: the quiz setup offers only it
      // B must not be the first topic: the setup always lists the section it has open.
      const [a, b] = singleSectionTopics(catalog).filter((t) =>
        catalog.recallCards.some((card) => card.topicId === t.topicId),
      );
      const openSetup = async () => {
        await page.goto('quiz');
        await quiz.openFilters();
      };
      const expectNarrowed = async () => {
        await openSetup();
        await expect(quiz.section(a!.sectionId)).toBeVisible();
        await expect(quiz.topicTabs).toHaveCount(2);
        await expect(quiz.level('focus')).toHaveAttribute('aria-pressed', 'true');
        await expect(quiz.section(b!.sectionId)).toHaveCount(0);

        // 2. Recall offers only topic A
        await recall.goto();
        await expect(recall.topic(a!.topicId)).toBeVisible();
        await expect(recall.topic(b!.topicId)).toHaveCount(0);
      };
      await seedFocus(page, { topics: [a!.topicId] });
      await expectNarrowed();

      // 3. «Усі теми» widens both
      await profile.chooseScope('all');
      await openSetup();
      await expect(quiz.section(b!.sectionId)).toBeVisible();
      await expect(quiz.topicTabs).toHaveCount(0);
      await expect(quiz.level('focus')).toHaveCount(0);
      await recall.goto();
      await expect(recall.topic(b!.topicId)).toBeVisible();

      // 4. «Мій фокус» narrows both again
      await profile.chooseScope('focus');
      await expectNarrowed();
    },
  );

  test(
    '«Змінити» on the profile opens the focus setup with the saved topics',
    { tag: ['@REQ-GEN-13'] },
    async ({ page, catalog, profile, focus }) => {
      // 1. A guest with one saved topic opens the profile
      const { topicId } = singleSectionTopics(catalog)[0]!;
      await seedFocus(page, { topics: [topicId] });
      await profile.goto();
      await expect(profile.focusTopics).toHaveAttribute('data-value', '1');
      await expect(profile.focusEdit).toBeVisible();

      // 2. «Змінити» opens the setup with that topic ticked
      await profile.focusEdit.click();
      await expect(page).toHaveURL(/\/dash\?focus=edit$/);
      await expect(focus.setup).toBeVisible();
      await expect(focus.heading).toBeFocused();
      await expect(focus.ticked).toHaveCount(1);
      await expect(focus.topic(topicId)).toHaveAttribute('data-state', 'on');
    },
  );
});
