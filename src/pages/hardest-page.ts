import { expect, type Locator, type Page } from '@playwright/test';
import { Hardest } from '../api/schemas';
import { byTestId } from '../helpers/locators';

/**
 * `/questions/hardest`, public: questions by the share of correct first answers, hardest first.
 * `data-state` of `root` = `list`, or `collecting` with fewer than HARDEST_MIN_PAGE_ROWS rows.
 */
export class HardestPage {
  readonly root: Locator;
  readonly updated: Locator;
  readonly rows: Locator;
  readonly empty: Locator;
  readonly quizLink: Locator;
  /** The link to this page on `/questions` and on the level pages. */
  readonly hubLink: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('hardest-page');
    this.updated = page.getByTestId('hardest-updated');
    this.rows = page.getByTestId('hardest-row');
    this.empty = page.getByTestId('hardest-empty');
    this.quizLink = page.getByTestId('hardest-quiz-link');
    this.hubLink = page.getByTestId('iq-hardest-link');
  }

  row = (questionId: string) => byTestId(this.page, 'hardest-row', questionId);
  pct = (questionId: string) => this.row(questionId).getByTestId('hardest-pct');
  answers = (questionId: string) => this.row(questionId).getByTestId('hardest-answers');
  topicLink = (questionId: string) => this.row(questionId).getByTestId('hardest-topic-link');

  /** The numbers on the page, in DOM order, in the shape of the API's `items`. */
  items(): Promise<Hardest['items']> {
    return this.rows.evaluateAll((rows) =>
      rows.map((row) => ({
        questionId: row.getAttribute('data-key')!,
        answered: Number(
          row.querySelector('[data-testid="hardest-answers"]')?.getAttribute('data-value'),
        ),
        correctPct: Number(row.getAttribute('data-value')),
      })),
    );
  }

  /**
   * Opens the page and returns the list it rendered: parallel tests answer questions, so a
   * separate API read could already differ.
   */
  async goto(): Promise<Hardest> {
    const [response] = await Promise.all([
      this.page.waitForResponse(/\/stats\/hardest$/),
      this.page.goto('questions/hardest'),
    ]);
    await expect(this.root).toBeVisible();
    return Hardest.parse(await response.json());
  }

  /** Opens the page from the question hub, `/questions`. */
  async openFromHub(): Promise<void> {
    await this.page.goto('questions');
    await this.hubLink.click();
  }

  /**
   * From now on this page gets only the first `count` rows of the real list: the statistics are
   * shared and only grow, so a short list cannot be arranged through the API.
   */
  async keepFirst(count: number): Promise<void> {
    await this.page.route(/\/stats\/hardest$/, async (route) => {
      const response = await route.fetch();
      const list = Hardest.parse(await response.json());
      if (list.items.length < count) throw new Error(`Only ${list.items.length} rows to cut`);
      await route.fulfill({ response, json: { ...list, items: list.items.slice(0, count) } });
    });
  }
}
