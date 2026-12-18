// spec: specs/phase3-recall.md
// seed: tests/seed.spec.ts
import type { Page } from '@playwright/test';
import { expect, test } from '../../src/fixtures';
import { readGuest } from '../../src/helpers/guest-storage';
import { findGroup } from '../../src/helpers/recall';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const FIRST = Date.parse('2027-02-01T12:00:00+02:00');

/** Amounts of the guest's XP entries for one recall card. */
const recallXp = async (page: Page, cardId: string): Promise<number[]> =>
  ((await readGuest(page))?.xpLog ?? [])
    .filter((e) => e.reason === 'recall' && e.refId === cardId)
    .map((e) => e.amount);

const reviews = async (page: Page, cardId: string): Promise<number | undefined> =>
  (await readGuest(page))?.cards[cardId]?.reviews;

test.describe('REC-06 XP of a due card (guest)', () => {
  for (const { name, rating, days, amount } of [
    { name: '«Частково»', rating: 3, days: 3, amount: 3 },
    { name: '«Знаю»', rating: 5, days: 14, amount: 5 },
  ]) {
    test(
      `${name} pays nothing before its ${days} days are over`,
      { tag: ['@REQ-REC-06'] },
      async ({ page, api, recall }) => {
        // 1. Guest: rate the only card of a chapter
        const { id, cards } = findGroup(
          await api.recallCards(),
          'chapterId',
          (c) => c.length === 1,
        );
        const x = cards[0]!.id;
        await page.clock.install({ time: FIRST });
        await recall.goto(`ch/${id}`);
        await recall.start.click();
        await recall.rateNext(rating);
        await expect.poll(() => recallXp(page, x)).toEqual([amount]);

        // 2. An hour before the due time nothing is due; rate the card all the same
        await page.clock.setSystemTime(FIRST + days * DAY - HOUR);
        await recall.goto(`ch/${id}`);
        await expect(recall.caughtUp).toBeVisible();
        await recall.caughtSetup.click();
        await recall.start.click();
        await recall.rateNext(rating);
        await expect.poll(() => reviews(page, x)).toBe(2);
        expect(await recallXp(page, x)).toEqual([amount]);
      },
    );

    test(
      `${name} pays again ${days} days later`,
      { tag: ['@REQ-REC-06'] },
      async ({ page, api, recall }) => {
        // 1. Guest: rate the only card of a chapter
        const { id, cards } = findGroup(
          await api.recallCards(),
          'chapterId',
          (c) => c.length === 1,
        );
        const x = cards[0]!.id;
        await page.clock.install({ time: FIRST });
        await recall.goto(`ch/${id}`);
        await recall.start.click();
        await recall.rateNext(rating);
        await expect.poll(() => recallXp(page, x)).toEqual([amount]);

        // 2. An hour after the due time the card is due; rate it
        await page.clock.setSystemTime(FIRST + days * DAY + HOUR);
        await recall.goto(`ch/${id}`);
        await expect(recall.hero).toHaveAttribute('data-value', '1');
        await recall.start.click();
        await recall.rateNext(rating);
        await expect.poll(() => reviews(page, x)).toBe(2);
        expect(await recallXp(page, x)).toEqual([amount, amount]);
      },
    );
  }

  test(
    'a «Не знаю» card pays again on the next local day, not before midnight',
    { tag: ['@REQ-REC-06'] },
    async ({ page, api, recall }) => {
      const chapter = findGroup(await api.recallCards(), 'chapterId', (c) => c.length === 1);
      const x = chapter.cards[0]!.id;
      const rateDontKnow = async (): Promise<void> => {
        await recall.goto(`ch/${chapter.id}`);
        await recall.start.click();
        await recall.rateNext(1);
      };

      // 1. Guest at 23:00 Kyiv: rate 1
      await page.clock.install({ time: new Date('2027-02-01T23:00:00+02:00') });
      await rateDontKnow();
      await expect.poll(() => reviews(page, x)).toBe(1);
      expect(await recallXp(page, x)).toHaveLength(1);

      // 2. 23:59 the same day: no new XP
      await page.clock.setSystemTime(new Date('2027-02-01T23:59:00+02:00'));
      await rateDontKnow();
      await expect.poll(() => reviews(page, x)).toBe(2);
      expect(await recallXp(page, x)).toHaveLength(1);

      // 3. 00:01 the next day: XP again
      await page.clock.setSystemTime(new Date('2027-02-02T00:01:00+02:00'));
      await rateDontKnow();
      await expect.poll(async () => (await recallXp(page, x)).length).toBe(2);
    },
  );
});
