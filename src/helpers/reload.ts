import type { Page } from '@playwright/test';

/**
 * Marks the loaded document; the returned check is true while the page has not been reloaded.
 * A marker, not `performance.timeOrigin`: `page.clock` replaces `performance`.
 */
export async function markLoad(page: Page): Promise<() => Promise<boolean>> {
  await page.evaluate(() => Object.assign(window, { pwSameLoad: true }));
  return () => page.evaluate(() => 'pwSameLoad' in window);
}
