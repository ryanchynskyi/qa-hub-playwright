import { expect, type Locator, type Page } from '@playwright/test';

/**
 * «Чому N?» of the home: where the readiness number comes from. Opened by the readiness block
 * (`open`, `aria-expanded`); the panel and its topic rows exist only while it is open. It counts
 * answers to questions, not finished runs, so imported runs do not change it.
 */
export class WhyPanel {
  readonly open: Locator;
  readonly root: Locator;
  readonly close: Locator;
  readonly scrim: Locator;
  readonly formula: Locator;
  readonly correct: Locator;
  readonly wrong: Locator;
  readonly unseen: Locator;
  readonly total: Locator;
  /** Every topic row: `data-key` = topic, `data-state` tested/untested, `data-value` = skill %. */
  readonly topics: Locator;

  constructor(readonly page: Page) {
    this.open = page.getByTestId('why-open');
    this.root = page.getByTestId('why-panel');
    this.close = page.getByTestId('why-close');
    this.scrim = page.getByTestId('why-scrim');
    this.formula = page.getByTestId('why-formula');
    this.correct = page.getByTestId('why-correct');
    this.wrong = page.getByTestId('why-wrong');
    this.unseen = page.getByTestId('why-unseen');
    this.total = page.getByTestId('why-total');
    // The id itself ends with the topic (`skill-sql`), so the rows are matched by its start.
    this.topics = page.getByTestId('topics').locator('[data-testid^="skill-"]');
  }

  topic(topicId: string): Locator {
    return this.topics.and(this.page.locator(`[data-key="${topicId}"]`));
  }

  async show(): Promise<void> {
    await this.open.click();
    await expect(this.root).toBeVisible();
  }

  /** The scrim covers the page but the panel lies over its middle: click a corner. */
  async clickScrim(): Promise<void> {
    await this.scrim.click({ position: { x: 5, y: 5 } });
  }
}
