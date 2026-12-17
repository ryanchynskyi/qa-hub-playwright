import type { Page } from '@playwright/test';

/**
 * Records `data-theme` of the page at the moment its body appears, before anything is painted.
 * Later it is too late: an attribute set then is the flash. Call before the load under test.
 */
export async function recordThemeAtFirstPaint(page: Page): Promise<() => Promise<string | null>> {
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      observer.disconnect();
      const theme = document.documentElement.dataset.theme ?? 'dark';
      (window as unknown as { themeAtFirstPaint: string }).themeAtFirstPaint = theme;
    }).observe(document, { childList: true, subtree: true });
  });
  return () =>
    page.evaluate(
      () => (window as unknown as { themeAtFirstPaint?: string }).themeAtFirstPaint ?? null,
    );
}
