import { expect } from '@playwright/test';
import type { ApiClient } from '../api/client';
import type { Catalog, RecallCard } from '../api/schemas';

const DAY = 86_400_000;

/** A rated card: due `dueInDays` from now (0 or less: due already; the server caps it at 14). */
export interface RatedCard {
  id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  dueInDays: number;
}

/**
 * Gives the account rated cards through the import: any rating can be due today without a clock,
 * while a real rating of 2..5 is due only days later. Imported cards pay no recall XP that day.
 */
export async function importCards(
  api: ApiClient,
  token: string,
  cards: RatedCard[],
): Promise<void> {
  const now = Date.now();
  const { imported } = await api.importProgress(token, {
    source: 'guest',
    questions: {},
    cards: Object.fromEntries(
      cards.map(({ id, rating, dueInDays }) => [
        id,
        // a minute back: a card due "now" is due whichever clock, ours or the server's, is ahead
        { rating, reviews: 1, history: [rating], dueAt: now + dueInDays * DAY - 60_000 },
      ]),
    ),
    articlesRead: {},
    attempts: {},
  });
  // The server drops an unknown or hidden card without an error.
  expect(imported.cards).toBe(cards.length);
}

/**
 * Gives the account a whole topic known: every question right, every card «Знаю» and not due. No
 * shorter way: a topic stops being weak at 70 % of all its questions and cards.
 */
export async function importKnownTopic(
  api: ApiClient,
  token: string,
  catalog: Catalog,
  topicId: string,
): Promise<void> {
  const sections = catalog.sections.filter((s) => s.topicId === topicId).map((s) => s.id);
  const questions = catalog.questions.filter((q) => sections.includes(q.sectionId));
  const cards = catalog.recallCards.filter((c) => c.topicId === topicId);
  const dueAt = Date.now() + 14 * DAY;
  const { imported } = await api.importProgress(token, {
    source: 'guest',
    questions: Object.fromEntries(questions.map((q) => [q.id, { lastResult: 1 as const }])),
    cards: Object.fromEntries(
      cards.map((c) => [c.id, { rating: 5, reviews: 1, history: [5], dueAt }]),
    ),
    articlesRead: {},
    attempts: {},
  });
  expect(imported).toMatchObject({ questions: questions.length, cards: cards.length });
}

export interface CardGroup {
  id: string;
  cards: RecallCard[];
}

/** Every topic or chapter that has cards, in the order of the API. */
export function cardGroups(cards: RecallCard[], by: 'topicId' | 'chapterId'): CardGroup[] {
  const ids = [...new Set(cards.map((c) => c[by]))];
  return ids.map((id) => ({ id, cards: cards.filter((c) => c[by] === id) }));
}

/** Topics with cards, the smallest first. */
export const topicsBySize = (cards: RecallCard[]): CardGroup[] =>
  cardGroups(cards, 'topicId').sort((a, b) => a.cards.length - b.cards.length);

/** The first topic or chapter whose cards fit the test: `(cards) => cards.length === 1`. */
export function findGroup(
  cards: RecallCard[],
  by: 'topicId' | 'chapterId',
  fits: (cards: RecallCard[]) => boolean,
): CardGroup {
  const group = cardGroups(cards, by).find((g) => fits(g.cards));
  if (!group) throw new Error(`No ${by} of the recall cards fits the test`);
  return group;
}

export const coreCount = (cards: RecallCard[]): number => cards.filter((c) => c.core).length;
