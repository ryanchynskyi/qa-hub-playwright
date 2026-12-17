import type { Page } from '@playwright/test';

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

/** The questions of the saved run, sorted: which ones it holds, not their order. Empty without a run. */
export const savedRunIds = async (page: Page, sectionId: string): Promise<string[]> =>
  [...((await readSavedRun(page, sectionId))?.ids ?? [])].sort();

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
