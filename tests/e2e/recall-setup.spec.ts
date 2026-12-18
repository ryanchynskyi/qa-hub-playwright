// spec: specs/phase3-recall.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { recordUrls } from '../../src/helpers/network';
import {
  cardGroups,
  coreCount,
  findGroup,
  importCards,
  importKnownTopic,
  topicsBySize,
} from '../../src/helpers/recall';

const PRESETS = ['core', 'quick', 'new', 'all'] as const;

test.describe('REC-01 Routes and scope choice', () => {
  test(
    'routes preselect the scope and topic rows navigate',
    { tag: ['@REQ-REC-01'] },
    async ({ page, api, recall }) => {
      // 1. Guest: goto recall/all
      const cards = await api.recallCards();
      const topics = cardGroups(cards, 'topicId');
      const t = topics[0]!;
      const u = topics.find((g) => g.cards.length !== t.cards.length)!;
      const c = cardGroups(cards, 'chapterId')[0]!;
      await recall.goto('all');
      await expect(recall.topic('all')).toHaveAttribute('aria-pressed', 'true');
      await expect(recall.pool).toHaveAttribute('data-value', String(cards.length));
      await expect(recall.dueSwitch).not.toBeChecked();

      // 2. goto recall/due
      await recall.goto('due');
      await expect(recall.dueSwitch).toBeChecked();
      await expect(recall.start).toBeDisabled();
      await expect(recall.start).toHaveAttribute('data-value', '0');

      // 3. goto recall/<T>
      await recall.goto(t.id);
      await expect(recall.topic(t.id)).toHaveAttribute('aria-pressed', 'true');
      await expect(recall.topic('all')).toHaveAttribute('aria-pressed', 'false');
      await expect(recall.pool).toHaveAttribute('data-value', String(t.cards.length));

      // 4. goto recall/ch/<C>
      await recall.goto(`ch/${c.id}`);
      await expect(recall.chapterRow(c.id)).toBeVisible();
      await expect(recall.chapterRow(c.id)).toHaveAttribute('aria-pressed', 'true');
      await expect(recall.pool).toHaveAttribute('data-value', String(c.cards.length));

      // 5. Click topic(U), then topic('all')
      await expect(recall.topic(u.id)).toBeVisible();
      await recall.topic(u.id).click();
      await expect(page).toHaveURL(`recall/${u.id}`);
      await expect(recall.topic(u.id)).toHaveAttribute('aria-pressed', 'true');
      await expect(recall.pool).toHaveAttribute('data-value', String(u.cards.length));
      await expect(recall.chapterRow(c.id)).toHaveCount(0);
      await recall.topic('all').click();
      await expect(page).toHaveURL('recall/all');
    },
  );
});

test.describe('REC-02 Setup of a scope', () => {
  test(
    'four counters add up and «Знаю» never counts a due card',
    { tag: ['@REQ-REC-02'] },
    async ({ page, api, user, signIn, recall }) => {
      // 1. Account: topic T, A=5 (14 days), B=3 (3 days), C=1 (today), D=5 (today). C and D are
      // both core or both not: the default preset then starts both, whatever the content order.
      const t = findGroup(await api.recallCards(), 'topicId', (c) => c.length >= 4);
      const pair = [true, false]
        .map((core) => t.cards.filter((card) => !!card.core === core))
        .find((group) => group.length >= 2)!;
      const [c, d] = pair.map((card) => card.id);
      const [a, b] = t.cards
        .filter((card) => !pair.slice(0, 2).includes(card))
        .map((card) => card.id);
      await importCards(api, user.token, [
        { id: a!, rating: 5, dueInDays: 14 },
        { id: b!, rating: 3, dueInDays: 3 },
        { id: c!, rating: 1, dueInDays: 0 },
        { id: d!, rating: 5, dueInDays: 0 },
      ]);

      // 2. goto recall/<T>: new + due + learning + know = n
      await signIn(user);
      await recall.goto(t.id);
      const n = t.cards.length;
      await recall.expectPool({ total: n, fresh: n - 4, due: 2, learning: 1, know: 1 });
      await expect(recall.pool).toHaveAttribute('data-later', '2');
      await expect(recall.hero).toHaveAttribute('data-value', '2');
      await expect(recall.dueSwitch).toBeChecked();
      await expect(recall.start).toHaveAttribute('data-value', '2');

      // 3. Without scrolling: the page is longer than the screen, start is fully on it
      await expect
        .poll(() => page.evaluate(() => document.scrollingElement!.scrollHeight > innerHeight))
        .toBe(true);
      await expect(recall.start).toBeInViewport({ ratio: 1 });

      // 4. Switch off, all cards, preset «Нові»: only the n - 4 cards never rated
      await recall.dueSwitch.click();
      await recall.count('all').click();
      await recall.preset('new').click();
      await expect(recall.preset('new')).toHaveAttribute('data-state', 'on');
      await expect(recall.start).toHaveAttribute('data-value', String(n - 4));
    },
  );

  test(
    'presets: default core, a change of count or switch drops it, quick as fallback',
    { tag: ['@REQ-REC-02'] },
    async ({ api, recall }) => {
      // 1. Guest: a topic with fewer than 10 core cards and at least 21 cards
      const cards = await api.recallCards();
      const t = findGroup(cards, 'topicId', (c) => coreCount(c) < 10 && c.length >= 21);
      const coreN = String(coreCount(t.cards));
      await recall.goto(t.id);
      await expect(recall.hero).toHaveCount(0);
      await expect(recall.preset('core')).toHaveAttribute('data-state', 'on');
      await expect(recall.preset('core')).toHaveAttribute('data-value', coreN);
      await expect(recall.start).toHaveAttribute('data-value', coreN);

      // 2. Click preset('all')
      await recall.preset('all').click();
      await expect(recall.preset('all')).toHaveAttribute('data-state', 'on');
      await expect(recall.preset('core')).toHaveAttribute('data-state', 'off');
      await expect(recall.start).toHaveAttribute('data-value', '10');

      // 3. Click count('20'), then preset('quick') (10 cards), then preset('new')
      await recall.count('20').click();
      for (const key of PRESETS) {
        await expect(recall.preset(key)).toHaveAttribute('data-state', 'off');
      }
      await expect(recall.start).toHaveAttribute('data-value', '20');
      await recall.preset('quick').click();
      await expect(recall.preset('quick')).toHaveAttribute('data-state', 'on');
      await expect(recall.start).toHaveAttribute('data-value', '10');
      await recall.preset('new').click();
      await expect(recall.preset('new')).toHaveAttribute('data-state', 'on');
      await expect(recall.start).toHaveAttribute('data-value', '20');

      // 4. Click dueSwitch
      await recall.dueSwitch.click();
      for (const key of PRESETS) {
        await expect(recall.preset(key)).toHaveAttribute('data-state', 'off');
      }
      await expect(recall.start).toHaveAttribute('data-value', '0');

      // 5. goto a chapter with no core card
      const chapter = findGroup(cards, 'chapterId', (c) => coreCount(c) === 0);
      await recall.goto(`ch/${chapter.id}`);
      await expect(recall.preset('core')).toBeDisabled();
      await expect(recall.preset('core')).toHaveAttribute('data-value', '0');
      await expect(recall.preset('quick')).toHaveAttribute('data-state', 'on');
      await expect(recall.start).toHaveAttribute(
        'data-value',
        String(Math.min(10, chapter.cards.length)),
      );
    },
  );

  test(
    'start takes exactly N cards and is disabled on an empty pool',
    { tag: ['@REQ-REC-02'] },
    async ({ api, recall }) => {
      // 1. Guest: goto recall/<T>, click preset('all')
      const t = findGroup(
        await api.recallCards(),
        'topicId',
        (c) => coreCount(c) < 10 && c.length >= 21,
      );
      await recall.goto(t.id);
      await recall.preset('all').click();
      await expect(recall.count('10')).toHaveAttribute('aria-pressed', 'true');
      await expect(recall.start).toHaveAttribute('data-value', '10');

      // 2. Click count('all')
      await recall.count('all').click();
      await expect(recall.start).toHaveAttribute('data-value', String(t.cards.length));

      // 3. Click count('20')
      await recall.count('20').click();
      await expect(recall.start).toHaveAttribute('data-value', '20');

      // 4. Click start
      await expect(recall.start).toBeEnabled();
      await recall.start.click();
      await expect(recall.card).toBeVisible();
      await expect(recall.progress).toHaveAttribute('data-total', '20');
      await expect(recall.scope).toHaveAttribute('data-key', t.id);

      // 5. goto recall/due (nothing due)
      await recall.goto('due');
      await expect(recall.start).toBeDisabled();
      await expect(recall.start).toHaveAttribute('data-value', '0');
    },
  );

  test(
    'caught-up page: weak quiz link and next new cards',
    { tag: ['@REQ-REC-02'] },
    async ({ page, api, catalog, user, signIn, recall }) => {
      // 1. Account: one card of T rated 5, goto recall/<T>
      // more than 11: the 10 of «Нові картки · 10» must be the cap, not all that is left
      const t = findGroup(await api.recallCards(), 'topicId', (c) => c.length > 11);
      await api.rateCard(user.token, t.cards[0]!.id, 5);
      await signIn(user);
      await recall.goto(t.id);
      await expect(recall.caughtUp).toBeVisible();
      await expect(recall.caughtUp).toHaveAttribute('data-value', '1');
      await expect(recall.setup).toHaveCount(0);
      await expect(recall.pool).toHaveAttribute('data-due', '0');
      await expect(recall.pool).toHaveAttribute('data-new', String(t.cards.length - 1));
      await expect(recall.know).toHaveAttribute('data-value', '1');
      await expect(recall.nextNew).toHaveAttribute('data-value', '10');
      await expect(recall.weakQuiz).toHaveAttribute('data-key', t.id);
      await expect(recall.topicList).toBeVisible();
      await expect(recall.topic(t.id)).toHaveAttribute('aria-pressed', 'true');
      await expect(recall.caughtDashboard).toHaveAttribute('href', '/dash');

      // 2. Click weakQuiz
      await recall.weakQuiz.click();
      const section = catalog.sections.find((s) => s.topicId === t.id)!;
      await expect(page).toHaveURL(`quiz/${section.id}`);

      // 3. goto recall/<T>, click nextNew
      await recall.goto(t.id);
      await recall.nextNew.click();
      await expect(recall.card).toBeVisible();
      await expect(recall.progress).toHaveAttribute('data-total', '10');
      await expect(recall.last).toHaveAttribute('data-state', 'new');
    },
  );

  test(
    'the setup asks only the index; card text comes with the session',
    { tag: ['@REQ-REC-02'] },
    async ({ page, api, recall }) => {
      // 1. Guest: record the recall requests, goto recall/<T>
      const t = cardGroups(await api.recallCards(), 'topicId')[0]!;
      const urls = recordUrls(page, '/api/recall/');
      const asked = (part: string) => () => urls.some((url) => url.includes(part));
      await recall.goto(t.id);
      await expect(recall.start).toBeVisible();
      await expect(recall.start).toBeEnabled();
      await expect.poll(asked('/recall/index')).toBe(true);
      expect(asked('/recall/cards')()).toBe(false);

      // 2. Click start
      await recall.start.click();
      await expect(recall.card).toBeVisible();
      await expect.poll(asked('/recall/cards')).toBe(true);
    },
  );

  test(
    'no weak topic, no quiz link',
    { tag: ['@REQ-REC-02'] },
    async ({ api, catalog, user, signIn, recall }) => {
      // 1. Account: the topic with the fewest cards is fully known
      const t = topicsBySize(await api.recallCards())[0]!;
      await importKnownTopic(api, user.token, catalog, t.id);

      // 2. goto recall
      await signIn(user);
      await recall.goto();
      await expect(recall.caughtUp).toBeVisible();
      await expect(recall.know).toHaveAttribute('data-value', String(t.cards.length));
      await expect(recall.nextNew).toBeVisible();
      await expect(recall.weakQuiz).toHaveCount(0);
    },
  );
});

test.describe('REC-10 No intro block', () => {
  test(
    'no intro ids or text; one h1 on the setup, session and result',
    { tag: ['@REQ-REC-10'] },
    async ({ recall }) => {
      // 1. Guest: goto recall
      await recall.goto();
      await expect(recall.setup).toBeVisible();
      for (const removed of recall.removedIntro) await expect(removed).toHaveCount(0);
      await expect(recall.intro).toHaveCount(0);
      await expect(recall.h1).toHaveCount(1);

      // 2. Click start
      await recall.start.click();
      await expect(recall.card).toBeVisible();
      await expect(recall.h1).toHaveCount(1);

      // 3. Rate 5 and finish
      await recall.session([5]);
      await expect(recall.done).toBeVisible();
      await expect(recall.h1).toHaveCount(1);
    },
  );
});
