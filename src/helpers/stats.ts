import { expect } from '@playwright/test';
import type { ApiClient } from '../api/client';
import type { Catalog } from '../api/schemas';

/** The last result of questions, by id: 1 = right, 0 = wrong. */
export type Results = Record<string, 0 | 1>;

export interface QuizChapter {
  chapterId: string;
  title: string;
  sectionId: string;
  questionIds: string[];
}

/** Chapters with at least `min` questions, all of them in one section: their quiz link is known. */
export function quizChapters(catalog: Catalog, min: number): QuizChapter[] {
  return catalog.chapters.flatMap(({ id: chapterId, title }) => {
    const questions = catalog.questions.filter((q) => q.chapterId === chapterId);
    const sections = [...new Set(questions.map((q) => q.sectionId))];
    return questions.length >= min && sections.length === 1
      ? [{ chapterId, title, sectionId: sections[0]!, questionIds: questions.map((q) => q.id) }]
      : [];
  });
}

/** The first `right` questions answered right, the next `wrong` wrong. */
export const results = (questionIds: string[], right: number, wrong: number): Results =>
  Object.fromEntries(questionIds.slice(0, right + wrong).map((id, i) => [id, i < right ? 1 : 0]));

/**
 * Gives the account these results through the import: no streak, no daily task, no finished run; XP
 * as for first answers, at most 300 per account.
 */
export async function importResults(api: ApiClient, token: string, given: Results): Promise<void> {
  const { imported } = await api.importProgress(token, {
    source: 'guest',
    questions: Object.fromEntries(
      Object.entries(given).map(([id, lastResult]) => [id, { lastResult }]),
    ),
    cards: {},
    articlesRead: {},
    attempts: {},
  });
  // The server drops an id it does not know without an error.
  expect(imported.questions).toBe(Object.keys(given).length);
}
