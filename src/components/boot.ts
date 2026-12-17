import type { Locator, Page } from '@playwright/test';

/** What stands in for a view while its data is slow or failed to load. */
export class Boot {
  /** The API has not answered for 2 s: `data-state` waiting, after 60 s slow (with the retry). */
  readonly coldStart: Locator;
  /** Seconds since the app started to wait, in `data-value`. */
  readonly coldStartElapsed: Locator;
  readonly coldStartRetry: Locator;
  readonly loadError: Locator;
  readonly loadErrorDetails: Locator;
  readonly loadErrorRetry: Locator;

  constructor(page: Page) {
    this.coldStart = page.getByTestId('cold-start');
    this.coldStartElapsed = page.getByTestId('cold-start-elapsed');
    this.coldStartRetry = page.getByTestId('cold-start-retry');
    this.loadError = page.getByTestId('load-error');
    this.loadErrorDetails = page.getByTestId('load-error-details');
    this.loadErrorRetry = page.getByTestId('load-error-retry');
  }
}
