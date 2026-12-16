import { expect } from '@playwright/test';
import type { ApiClient } from '../api/client';
import type { Catalog } from '../api/schemas';
import { localDate } from './data';

/** A finished quiz run `daysAgo` days ago: `n` answers, `y` of them right. */
export interface PastRun {
  sectionId: string;
  daysAgo: number;
  n: number;
  y: number;
}

/**
 * Gives the account finished runs on past days through the import, the only way without the server
 * clock. They grant no XP and record no answers: the week's accuracy, practice days and topic rows
 * see them, readiness does not. Any run ends the start checklist.
 */
export async function importRuns(api: ApiClient, token: string, runs: PastRun[]): Promise<void> {
  const attempts: Record<string, { at: number; n: number; y: number }[]> = {};
  for (const { sectionId, daysAgo, n, y } of runs) {
    // 10:00 UTC is 12:00 or 13:00 in Kyiv: far from midnight on both sides of a DST change.
    const at = Date.parse(`${localDate(-daysAgo)}T10:00:00Z`);
    (attempts[sectionId] ??= []).push({ at, n, y });
  }
  const { imported } = await api.importProgress(token, {
    source: 'guest',
    questions: {},
    cards: {},
    articlesRead: {},
    attempts,
  });
  // The server drops a run it does not accept without an error.
  expect(imported.attempts).toBe(runs.length);
}

/** Records real answers to a section, the first `right` ones correct, and finishes the run. */
export async function finishRun(
  api: ApiClient,
  token: string,
  sectionId: string,
  { right, wrong }: { right: number; wrong: number },
): Promise<void> {
  const ids = (await api.questions(sectionId)).slice(0, right + wrong).map((q) => q.id);
  for (const [i, id] of ids.entries()) {
    const correct = await api.correctIndex(id);
    await api.checkAnswer(id, i < right ? correct : correct === 0 ? 1 : 0, token);
  }
  await api.finishQuiz(token, sectionId, ids);
}

/**
 * Topics with exactly one quiz section, in catalog order, without the catalog's first topic: the
 * app falls back to the first one, so a test that uses it cannot tell a right choice from that.
 */
export function singleSectionTopics(catalog: Catalog): { topicId: string; sectionId: string }[] {
  return catalog.topics.slice(1).flatMap(({ id: topicId }) => {
    const sections = catalog.sections.filter((s) => s.topicId === topicId);
    return sections.length === 1 ? [{ topicId, sectionId: sections[0]!.id }] : [];
  });
}
