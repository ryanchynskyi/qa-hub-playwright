import type { Locator, Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

/** The guest landing: `/` and `/dash` of a first visit (`visitor: 'new'`), inside the normal shell. */
export class LandingPage {
  readonly root: Locator;
  /** Every «Пройти 5 питань»: one, in the hero. */
  readonly start: Locator;
  /** The sample question, a picture for assistive technology (`role=img`). */
  readonly demo: Locator;
  readonly stats: Locator;
  /** The numbered steps: `data-key` quiz, setup, recall. */
  readonly steps: Locator;
  readonly login: Locator;
  readonly authorCard: Locator;
  /** The button that followed the scroll; the short landing dropped it. */
  readonly stickyCta: Locator;
  /** Every link and button of the landing. */
  readonly controls: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('guest-home');
    this.start = page.getByTestId('guest-home-start');
    this.demo = page.getByTestId('landing-demo');
    this.stats = page.getByTestId('landing-stats');
    this.steps = page.getByTestId('guest-home-step');
    this.login = page.getByTestId('landing-login');
    this.authorCard = page.getByTestId('author-card');
    this.stickyCta = page.getByTestId('landing-sticky-cta');
    this.controls = this.root.locator('a, button');
  }

  /** `data-value` = the count of the catalogue. */
  stat(key: 'questions' | 'cards' | 'articles' | 'topics'): Locator {
    return byTestId(this.stats, 'landing-stat', key);
  }

  /** CSS animations set on the landing or anything in it, running or already over. */
  animations(): Promise<string[]> {
    return this.root.evaluate((root) =>
      [root, ...root.querySelectorAll('*')]
        .map((el) => getComputedStyle(el).animationName)
        .filter((name) => name !== 'none'),
    );
  }
}
