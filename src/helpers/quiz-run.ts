import type { Page } from '@playwright/test';
import { env } from '../config/env';

/** The app's key ($APP_DIR apps/web/src/lib/quiz-resume.ts); per tab, it survives a reload. */
const KEY = 'qa-hub-quiz-run-v1:';

/** A running quiz as the app saves it: `res` holds the verdicts (yes / no / skipped) so far. */
export interface SavedRun {
  ids: string[];
  res: Record<string, 'y' | 'n' | 's'>;
  startedAt: number;
}

/** The saved run of a section, null when there is nothing to resume. */
export const readSavedRun = (page: Page, sectionId: string): Promise<SavedRun | null> =>
  page.evaluate((key) => {
    const raw = sessionStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as SavedRun);
  }, KEY + sectionId);

/**
 * Saves a run that started `ageMs` ago, for states a test cannot wait for (6 hours) or reach
 * between two clicks. The page must be on the app's origin; the caller reloads.
 */
export async function writeSavedRun(
  page: Page,
  sectionId: string,
  { ids, res, ageMs }: Pick<SavedRun, 'ids' | 'res'> & { ageMs: number },
): Promise<void> {
  await page.evaluate(
    ([key, run, age]) =>
      sessionStorage.setItem(key, JSON.stringify({ ...run, startedAt: Date.now() - age })),
    [KEY + sectionId, { ids, res }, ageMs] as const,
  );
}

/**
 * Relabels the levels of a section for this page: the last `count` questions are junior, the rest
 * senior. The real response passes through, only `level` changes: no section of today's content has
 * fewer than 10 junior questions. Returns the ids that became junior, known once the page has asked.
 */
export async function onlyJunior(
  page: Page,
  sectionId: string,
  count: number,
): Promise<() => string[]> {
  let junior: string[] = [];
  await page.route(`${env.apiURL}sections/${sectionId}/questions*`, async (route) => {
    const response = await route.fetch();
    const questions = (await response.json()) as { id: string; level: string }[];
    const from = questions.length - count;
    junior = questions.slice(from).map((q) => q.id);
    const json = questions.map((q, i) => ({ ...q, level: i < from ? 'senior' : 'junior' }));
    await route.fulfill({ response, json });
  });
  return () => junior;
}
