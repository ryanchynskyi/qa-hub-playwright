import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

/** The games hub, `/games`; only on the Ukrainian site. */
export class GamesPage {
  readonly root: Locator;
  readonly cards: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('games-page');
    this.cards = page.getByTestId('games-card');
  }

  card = (key: 'bughunt' | 'codereview' | 'sql') => byTestId(this.page, 'games-card', key);
  openLink = (key: 'bughunt' | 'codereview' | 'sql') => byTestId(this.page, 'games-open', key);

  async goto(): Promise<void> {
    await this.page.goto('games');
    await expect(this.root).toBeVisible();
  }

  /** Key and place of every card, in DOM order. */
  cardBoxes(): Promise<{ key: string; x: number; y: number }[]> {
    return this.cards.evaluateAll((cards) =>
      cards.map((card) => {
        const { x, y } = card.getBoundingClientRect();
        return { key: card.getAttribute('data-key')!, x: Math.round(x), y: Math.round(y) };
      }),
    );
  }
}
