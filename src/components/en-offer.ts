import type { Locator, Page } from '@playwright/test';

/** The strip «Available in English» for a first visit without Ukrainian in the browser. */
export class EnOffer {
  /** The app's key: `new`, then `open` (seen, not answered), then `closed`; none if never offered. */
  static readonly KEY = 'qa-hub-en-offer';

  readonly strip: Locator;
  readonly switch: Locator;
  readonly close: Locator;

  constructor(page: Page) {
    this.strip = page.getByTestId('en-offer');
    this.switch = page.getByTestId('en-offer-switch');
    this.close = page.getByTestId('en-offer-close');
  }
}
