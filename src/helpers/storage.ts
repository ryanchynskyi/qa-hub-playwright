import type { Page } from '@playwright/test';
import type { QuestionLevel } from '../api/schemas';

/** Raw localStorage value (null if absent); keys: $APP_DIR/docs/test-ids.md. */
export const readStorage = (page: Page, key: string): Promise<string | null> =>
  page.evaluate((k) => localStorage.getItem(k), key);

/**
 * Gives a new visitor (`test.use({ visitor: 'new' })`) a saved focus before the app loads; the other
 * visitors have theirs written on every load. Only into an empty storage: a choice made in the test
 * («Усі теми») stays over a `goto`.
 */
export async function seedFocus(
  page: Page,
  { topics, level = 'middle' }: { topics: string[]; level?: QuestionLevel },
): Promise<void> {
  await page.addInitScript(
    (focus) => {
      if (localStorage.getItem('qa-hub-focus') !== null) return;
      localStorage.setItem('qa-hub-focus', JSON.stringify(focus));
      localStorage.setItem('qa-hub-tour-v1', JSON.stringify({ stage: 'done' }));
    },
    { track: 'manual', level, topics, scope: 'focus' },
  );
}
