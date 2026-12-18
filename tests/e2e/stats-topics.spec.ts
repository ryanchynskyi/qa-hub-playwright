// spec: specs/phase3-stats.md
// seed: tests/seed.spec.ts

import { expect, test } from '../../src/fixtures';
import { attrs } from '../../src/helpers/locators';
import { importRuns, singleSectionTopics } from '../../src/helpers/runs';
import { importResults, results } from '../../src/helpers/stats';

test.describe('PROG-07 Topic skill and medals', () => {
  test(
    'topic skill is the mean of the quiz share and the recall score',
    { tag: ['@REQ-PROG-07'] },
    async ({ api, catalog, user, signIn, dashboard, whyPanel }) => {
      // 1. Account: half of the topic's questions right, a finished run; of the recall cards a
      // quarter rated 5, a quarter 3, a quarter 1, the rest unrated. Unrated cards count as 0 and a
      // rating r as (r - 1) / 4: `/ rated` or `r / 5` would give another value.
      const cards = await api.recallCards();
      const { topicId, sectionId } = singleSectionTopics(catalog).find((t) =>
        cards.some((c) => c.topicId === t.topicId),
      )!;
      const ids = catalog.questions.filter((q) => q.sectionId === sectionId).map((q) => q.id);
      const half = Math.floor(ids.length / 2);
      await importResults(api, user.token, results(ids, half, 0));
      await importRuns(api, user.token, [{ sectionId, daysAgo: 1, n: 10, y: 5 }]);
      const topicCards = cards.filter((c) => c.topicId === topicId);
      const quarter = Math.floor(topicCards.length / 4);
      const ratings = [5, 3, 1].flatMap((rating) => Array<number>(quarter).fill(rating));
      for (const [i, rating] of ratings.entries()) {
        await api.rateCard(user.token, topicCards[i]!.id, rating);
      }

      // 2. «Чому N?» shows the mean of the two parts
      await signIn(user);
      await dashboard.goto();
      await whyPanel.show();
      const recall = ratings.reduce((sum, r) => sum + (r - 1) / 4, 0) / topicCards.length;
      const skill = Math.round(((half / ids.length + recall) / 2) * 100);
      await expect(whyPanel.topic(topicId)).toHaveAttribute('data-value', String(skill));
      await expect(whyPanel.topic(topicId)).toHaveAttribute('data-state', 'tested');
    },
  );

  test(
    'medals at 60/75/90 % with 20+ answers (XP-013)',
    { tag: ['@REQ-PROG-07'] },
    async ({ api, catalog, user, signIn, stats }) => {
      // 1. Account with one run per topic: the shown accuracy and the gap add up to the next medal
      const table = [
        { n: 20, y: 12, value: '60', badge: 'bronze', text: 'до срібла 15' },
        { n: 20, y: 15, value: '75', badge: 'silver', text: 'до золота 15' },
        { n: 20, y: 18, value: '90', badge: 'gold', text: 'золото' },
        { n: 200, y: 179, value: '90', badge: 'silver', text: 'до золота 1' },
        { n: 100, y: 59, value: '59', badge: 'none', text: 'до бронзи 1' },
        { n: 19, y: 19, value: '100', badge: 'none', text: 'ще 1 відповідь до медалі' },
      ];
      const topics = singleSectionTopics(catalog).slice(0, table.length);
      const rows = table.map((row, i) => ({ ...row, ...topics[i]! }));
      await importRuns(
        api,
        user.token,
        rows.map(({ sectionId, n, y }) => ({ sectionId, daysAgo: 1, n, y })),
      );
      await signIn(user);
      await stats.goto('topics');
      await expect(stats.topicRows).toHaveCount(6);

      // 2. Badge, value and medal of each row
      for (const { topicId, value, badge } of rows) {
        await expect(stats.topic(topicId)).toHaveAttribute('data-state', 'started');
        await expect(stats.topic(topicId)).toHaveAttribute('data-badge', badge);
        await expect(stats.topic(topicId)).toHaveAttribute('data-value', value);
        await expect(stats.medal(topicId)).toHaveAttribute('data-key', badge);
      }

      // 3. Row texts, and the best accuracy first
      for (const { topicId, text } of rows) {
        await expect(stats.topic(topicId)).toContainText(text);
      }
      await expect
        .poll(() => attrs(stats.topicRows, 'data-value'))
        .toEqual(['100', '90', '90', '75', '60', '59']);
    },
  );
});
