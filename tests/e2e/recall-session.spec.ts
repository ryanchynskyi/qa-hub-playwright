// spec: specs/phase3-recall.md
// seed: tests/seed.spec.ts
import { expect, test } from '../../src/fixtures';
import { findGroup, importCards } from '../../src/helpers/recall';

test.describe('REC-03 Order of cards', () => {
  test(
    'due first (lowest rating first), then new, then the rest',
    { tag: ['@REQ-REC-03'] },
    async ({ api, user, signIn, recall }) => {
      // 1. Account: chapter with at least 6 cards; c1=3, c2=1, c3=2 are due, c4=5 is not
      const chapter = findGroup(await api.recallCards(), 'chapterId', (c) => c.length >= 6);
      const all = chapter.cards.map((card) => card.id);
      const [c1, c2, c3, c4] = all;
      await importCards(api, user.token, [
        { id: c1!, rating: 3, dueInDays: 0 },
        { id: c2!, rating: 1, dueInDays: 0 },
        { id: c3!, rating: 2, dueInDays: 0 },
        { id: c4!, rating: 5, dueInDays: 14 },
      ]);

      // 2. goto recall/ch/<C>
      await signIn(user);
      await recall.goto(`ch/${chapter.id}`);
      await expect(recall.pool).toHaveAttribute('data-due', '3');
      await expect(recall.dueSwitch).toBeChecked();

      // 3. dueSwitch off, preset all, count all
      await recall.dueSwitch.click();
      await recall.preset('all').click();
      await recall.count('all').click();
      await expect(recall.start).toHaveAttribute('data-value', String(all.length));

      // 4. Start and rate every card 5
      await recall.start.click();
      const ids = await recall.session(all.map(() => 5));
      expect(ids.slice(0, 3)).toEqual([c2, c3, c1]);
      expect(ids.at(-1)).toBe(c4);
      expect(ids.slice(3, -1).sort()).toEqual(all.slice(4).sort());
    },
  );

  test(
    'the recall-last tag of reviewed and new cards',
    { tag: ['@REQ-REC-03'] },
    async ({ api, user, signIn, recall }) => {
      // 1. Account: five cards of a chapter rated 1..5
      const chapter = findGroup(await api.recallCards(), 'chapterId', (c) => c.length >= 6);
      const rated = chapter.cards.slice(0, 5).map((card) => card.id);
      for (const [i, id] of rated.entries()) await api.rateCard(user.token, id, i + 1);
      await signIn(user);
      await recall.goto(`ch/${chapter.id}`);
      await expect(recall.pool).toHaveAttribute('data-due', '1');

      // 2. dueSwitch off, preset all, count all, start
      await recall.dueSwitch.click();
      await recall.preset('all').click();
      await recall.count('all').click();
      await recall.start.click();
      await expect(recall.card).toBeVisible();

      // 3. Read the tag of every card, then rate it 5
      const tags = new Map<string, { state: string | null; value: string | null; text: string }>();
      // The names of the ratings 1, 3, 5 as their buttons show them («1 Не знаю» → «Не знаю»)
      let names: string[] = [];
      for (let i = 0; i < chapter.cards.length; i++) {
        const id = await recall.currentCardId();
        const text = await recall.last.innerText();
        const state = await recall.last.getAttribute('data-state');
        const value = await recall.last.getAttribute('data-value');
        tags.set(id, { state, value, text });
        await recall.showAnswer();
        const labels = [1, 3, 5].map((r) => recall.rate(r).getAttribute('aria-label'));
        names = (await Promise.all(labels)).map((label) => label!.replace(/^\d+ /, ''));
        await recall.rateCard(5);
      }
      for (const [i, id] of rated.entries()) {
        expect(tags.get(id)).toMatchObject({ state: 'reviewed', value: String(i + 1) });
      }
      const unrated = chapter.cards[5]!.id;
      expect(tags.get(unrated)).toMatchObject({ state: 'new', value: null });
      const [t1, t2, t3, t4, t5] = rated.map((id) => tags.get(id)!.text);
      expect(t2).toBe(t3);
      expect(t4).toBe(t5);
      expect(new Set([t1, t2, t4, tags.get(unrated)!.text]).size).toBe(4);
      // 1 «не знаю», 2-3 «частково», 4-5 «знаю»: the tag ends with the name of that rating
      const [dont, partly, know] = names.map((name) => new RegExp(`: ${name}$`, 'i'));
      expect(t1).toMatch(dont!);
      expect(t2).toMatch(partly!);
      expect(t4).toMatch(know!);
    },
  );
});
