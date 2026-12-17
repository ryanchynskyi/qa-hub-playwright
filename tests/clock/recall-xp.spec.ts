import type { RateResult } from '../../src/api/schemas';
import { day, noon } from '../../src/helpers/clock';
import { expect, test } from '../../src/fixtures';

// spec: specs/phase3-recall.md (the server-clock half of REC-06)

const recallXp = ({ result }: RateResult): number =>
  result.grants.filter((g) => g.reason === 'recall').reduce((sum, g) => sum + g.amount, 0);

test(
  'a due card gives XP again on the next local day, not before midnight in the account zone',
  { tag: ['@REQ-REC-06'] },
  async ({ api, catalog, serverClock, user }) => {
    const id = catalog.recallCards[0]!.id;
    const rate = async (at: string, rating: number) => {
      await serverClock(at);
      return api.rateCard((await api.login(user)).accessToken, id, rating);
    };

    // 1. D0 noon, a new card rated 1: due at once, +3.
    expect(recallXp(await rate(noon(0), 1))).toBe(3);

    // 2. 23:59 in Kyiv (21:59 UTC): the card is due, the day is the same.
    const lateEvening = await rate(`${day(0)}T21:59:00Z`, 1);
    expect(recallXp(lateEvening), 'XP twice on one local day').toBe(0);
    expect(lateEvening.card.state.lastXpDate).toBe(day(0));

    // 3. 00:01 in Kyiv, still D0 in UTC: the next local day pays, +5 for «Знаю».
    const pastMidnight = await rate(`${day(0)}T22:01:00Z`, 5);
    expect(recallXp(pastMidnight), 'XP on the next local day').toBe(5);
    expect(pastMidnight.card.state.lastXpDate).toBe(day(1));
  },
);

for (const { rating, days, xp } of [
  { rating: 3, days: 3, xp: 3 },
  { rating: 5, days: 14, xp: 5 },
]) {
  test(
    `a card rated ${rating} gives XP again after ${days} days, not a day earlier`,
    { tag: ['@REQ-REC-06'] },
    async ({ api, catalog, serverClock, user }) => {
      const id = catalog.recallCards[0]!.id;
      const token = async () => (await api.login(user)).accessToken;
      // An early rating moves the due date, so the day before needs a card of its own.
      const early = catalog.recallCards[1]!.id;

      // 1. D0: two new cards get the rating.
      await serverClock(noon(0));
      const first = await token();
      await api.rateCard(first, id, rating);
      await api.rateCard(first, early, rating);

      // 2. A day before the due date: not due, 0 XP.
      await serverClock(noon(days - 1));
      const before = await api.rateCard(await token(), early, rating);
      expect(recallXp(before), `XP on day ${days - 1}`).toBe(0);

      // 3. On the due date, an hour later than the first rating: due, XP again.
      await serverClock(`${day(days)}T11:00:00Z`);
      const due = await api.rateCard(await token(), id, rating);
      expect(recallXp(due), `XP on day ${days}`).toBe(xp);
      expect(due.card.state.reviews).toBe(2);
    },
  );
}
