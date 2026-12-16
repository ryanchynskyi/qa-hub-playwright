import type { Locator, Page } from '@playwright/test';

/** «Сторінку не знайдено»: an unknown URL, `/kb/<topic>` or course chapter; the URL stays. */
export class NotFoundPage {
  readonly root: Locator;
  readonly homeLink: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('not-found');
    this.homeLink = page.getByTestId('not-found-home');
  }
}
