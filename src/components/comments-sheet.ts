import { expect, type Locator, type Page } from '@playwright/test';
import { CommentView } from '../api/schemas';
import { env } from '../config/env';
import { attrs, byTestId } from '../helpers/locators';

/**
 * «Коментарі · N» under a verdict or a revealed card, and the drawer it opens. The list is loaded
 * when the opener appears, so comments posted through the API before the answer are in it. Other
 * tests may comment on the same question: find rows by the id the API gave.
 */
export class CommentsSheet {
  /** `data-value` = the total; only after the verdict. */
  readonly opener: Locator;
  readonly root: Locator;
  readonly close: Locator;
  readonly rows: Locator;
  readonly best: Locator;
  readonly input: Locator;
  readonly send: Locator;
  readonly sendError: Locator;
  /** A vote, a delete or a ban that failed. */
  readonly notice: Locator;
  /** Guests: a link instead of the composer, and a hint under the comment they tried to vote on. */
  readonly login: Locator;
  readonly voteHint: Locator;
  private readonly anonymous: Locator;

  constructor(readonly page: Page) {
    this.opener = page.getByTestId('comments-open');
    this.root = page.getByTestId('comments-sheet');
    this.close = page.getByTestId('comments-close');
    this.rows = page.getByTestId('comment');
    this.best = page.getByTestId('comment-best');
    this.input = page.getByTestId('comments-input');
    this.send = page.getByTestId('comments-send');
    this.sendError = page.getByTestId('comments-send-error');
    this.notice = page.getByTestId('comments-notice');
    this.login = page.getByTestId('comments-login');
    this.voteHint = page.getByTestId('comment-vote-signin');
    this.anonymous = page.getByTestId('comments-anonymous');
  }

  sort(key: 'top' | 'new'): Locator {
    return byTestId(this.page, 'comments-sort', key);
  }

  item(id: number) {
    const row = byTestId(this.page, 'comment', id);
    const text = row.getByTestId('comment-text');
    return {
      row,
      up: row.getByTestId('comment-up'),
      down: row.getByTestId('comment-down'),
      score: row.getByTestId('comment-score'),
      text,
      /** Elements inside the text: none, a comment is plain text. */
      markup: text.locator('*'),
      /** `data-state` = `named` or `anonymous`. */
      author: row.getByTestId('comment-author'),
      best: row.getByTestId('comment-best'),
      delete: row.getByTestId('comment-delete'),
      ban: row.getByTestId('comment-ban'),
    };
  }

  async open(): Promise<void> {
    await expect(this.opener).toHaveAttribute('data-state', 'ready');
    await this.opener.click();
    await expect(this.root).toBeVisible();
  }

  /** Ids of the shown comments, in their order. */
  async keys(): Promise<number[]> {
    return (await attrs(this.rows, 'data-key')).map(Number);
  }

  /** Posts through the composer and returns the id the server gave. */
  async post(text: string, { anonymous = false } = {}): Promise<number> {
    await this.input.fill(text);
    await this.anonymous.setChecked(anonymous);
    const posted = this.page.waitForResponse(
      (res) => res.url() === `${env.apiURL}comments` && res.request().method() === 'POST',
    );
    await this.send.click();
    return CommentView.parse(await (await posted).json()).id;
  }

  /**
   * From now on this page gets only these comments out of the real list, for checks of the order and
   * of the first row. `patch` changes flags the test cannot arrange: the only staff account is the
   * owner, so a staff comment of somebody else does not exist.
   */
  async scopeTo(
    ids: number[],
    patch: Record<number, Partial<Pick<CommentView, 'mine' | 'staff'>>> = {},
  ): Promise<void> {
    await this.page.route(`${env.apiURL}comments?*`, async (route) => {
      const response = await route.fetch();
      const list = (await response.json()) as { items: CommentView[] };
      const items = list.items
        .filter((item) => ids.includes(item.id))
        .map((item) => ({ ...item, ...patch[item.id] }));
      await route.fulfill({ response, json: { ...list, items } });
    });
  }
}
