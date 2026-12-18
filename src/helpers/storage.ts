import type { Page } from '@playwright/test';

/** Raw localStorage value (null if absent); keys: $APP_DIR/docs/test-ids.md. */
export const readStorage = (page: Page, key: string): Promise<string | null> =>
  page.evaluate((k) => localStorage.getItem(k), key);

/** Sets a raw value, for states a test cannot wait for (a week ago); the app reads most on load. */
export const writeStorage = (page: Page, key: string, value: string): Promise<void> =>
  page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value] as const);
