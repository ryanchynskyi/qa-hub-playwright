import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

/**
 * The first run of a visit downloads a whole PostgreSQL (PGlite). Below the 30 s of a test, so a
 * start that never comes fails here, on the `expect`, not as a test timeout.
 */
const ENGINE = { timeout: 20_000 };

/** From this width the task and the editor stand side by side; below it there are three tabs. */
const WIDE = 1024;

export type SqlTab = 'task' | 'query' | 'result';

/**
 * SQL practice: the list `/sql` and a task `/sql/<n>`. A real PostgreSQL runs the query in the
 * browser, `POST /sql/check` checks the number. Progress: `src/helpers/sql-progress.ts`.
 */
export class SqlPage {
  readonly list: Locator;
  readonly items: Locator;
  /** The yellow card (key = the task it opens) and its button. */
  readonly continueCard: Locator;
  readonly open: Locator;
  /** Tasks passed (v); the page has two copies, one hidden by CSS. */
  readonly progress: Locator;
  /** The screen instead of the list while it loads or when it failed. */
  readonly status: Locator;

  /** The task screen: key = task id, state open / wrong / right / revealed. */
  readonly task: Locator;
  /** × in the head: list → home, task → list. */
  readonly leave: Locator;
  readonly schema: Locator;
  readonly schemaTables: Locator;
  readonly editor: Locator;
  readonly run: Locator;
  readonly clear: Locator;
  readonly result: Locator;
  /** The rows of the result (they carry no test id). */
  readonly resultRows: Locator;
  readonly error: Locator;
  /** PostgreSQL's refusal (key = SQLSTATE): our sentence, its own message and the line. */
  readonly errorText: Locator;
  /** The underlined word in the line of the error. */
  readonly badWord: Locator;
  /** «База не запустилась» and its «Спробувати ще раз». */
  readonly fail: Locator;
  readonly retry: Locator;

  readonly answerBlock: Locator;
  readonly answer: Locator;
  readonly check: Locator;
  readonly answerError: Locator;
  readonly verdict: Locator;
  readonly hint: Locator;
  readonly show: Locator;
  readonly showResult: Locator;
  /** The rows inside `showResult` (they carry no test id). */
  readonly showRows: Locator;
  readonly reveal: Locator;
  readonly rightAnswer: Locator;
  readonly solution: Locator;
  readonly mistakes: Locator;
  readonly kb: Locator;
  readonly next: Locator;
  /** Wide screens, after the verdict: to the query and back to the panel. */
  readonly back: Locator;
  readonly panelOpen: Locator;

  /** Phone only, from here on. */
  readonly tabs: Locator;
  readonly write: Locator;
  /** «ABC» / «SQL»: state `own` (the SQL keyboard) or `system`. */
  readonly keysToggle: Locator;
  readonly keyboard: Locator;
  readonly keys: Locator;
  readonly gapsView: Locator;
  readonly gaps: Locator;
  readonly gapOptions: Locator;
  readonly own: Locator;
  readonly toGaps: Locator;

  constructor(readonly page: Page) {
    this.list = page.getByTestId('sql-list');
    this.items = page.getByTestId('sql-item');
    this.continueCard = page.getByTestId('sql-continue');
    this.open = page.getByTestId('sql-open');
    this.progress = page.getByTestId('sql-progress').filter({ visible: true });
    this.status = page.getByTestId('sql-status');

    this.task = page.getByTestId('sql-task');
    this.leave = page.getByTestId('sql-leave');
    this.schema = page.getByTestId('sql-schema');
    this.schemaTables = page.getByTestId('sql-schema-table');
    this.editor = page.getByTestId('sql-editor');
    this.run = page.getByTestId('sql-run');
    this.clear = page.getByTestId('sql-clear');
    this.result = page.getByTestId('sql-result');
    this.resultRows = this.result.locator('tbody tr');
    this.error = page.getByTestId('sql-error');
    this.errorText = page.getByTestId('sql-error-text');
    this.badWord = this.errorText.locator('.sq-bad');
    this.fail = page.getByTestId('sql-fail');
    this.retry = page.getByTestId('sql-retry');

    this.answerBlock = page.getByTestId('sql-answer-block');
    this.answer = page.getByTestId('sql-answer');
    this.check = page.getByTestId('sql-check');
    this.answerError = page.getByTestId('sql-answer-error');
    this.verdict = page.getByTestId('sql-verdict');
    this.hint = page.getByTestId('sql-hint');
    this.show = page.getByTestId('sql-show');
    this.showResult = page.getByTestId('sql-show-result');
    this.showRows = this.showResult.locator('tbody tr');
    this.reveal = page.getByTestId('sql-reveal');
    this.rightAnswer = page.getByTestId('sql-right-answer');
    this.solution = page.getByTestId('sql-solution');
    this.mistakes = page.getByTestId('sql-mistake');
    this.kb = page.getByTestId('sql-kb');
    this.next = page.getByTestId('sql-next');
    this.back = page.getByTestId('sql-back');
    this.panelOpen = page.getByTestId('sql-panel-open');

    this.tabs = page.getByTestId('sql-tab');
    this.write = page.getByTestId('sql-write');
    this.keysToggle = page.getByTestId('sql-keys-toggle');
    this.keyboard = page.getByTestId('sql-keyboard');
    this.keys = page.getByTestId('sql-key');
    this.gapsView = page.getByTestId('sql-gaps');
    this.gaps = page.getByTestId('sql-gap');
    this.gapOptions = page.getByTestId('sql-gap-option');
    this.own = page.getByTestId('sql-own');
    this.toGaps = page.getByTestId('sql-to-gaps');
  }

  /** A row of the list: value = n of the URL, state new / done / shown. */
  item(taskId: string): Locator {
    return byTestId(this.page, 'sql-item', taskId);
  }

  /** The rows of one level. The level has no test id; its name is the same in both languages. */
  tier(name: 'Junior' | 'Middle' | 'Senior'): Locator {
    return this.page.getByRole('region', { name, exact: true }).getByTestId('sql-item');
  }

  tab(key: SqlTab): Locator {
    return byTestId(this.page, 'sql-tab', key);
  }

  /** A tab of the SQL keyboard: key = table name, `sql` or `signs`. */
  kbTab(key: string): Locator {
    return byTestId(this.page, 'sql-kb-tab', key);
  }

  /**
   * A key of the open keyboard tab: `SELECT`, `(`, a column as
   * `customers.city` (the text it types is its label) or an editing key (`back`).
   */
  key(id: string): Locator {
    return byTestId(this.page, 'sql-key', id);
  }

  async gotoList(): Promise<void> {
    await this.page.goto('sql');
    await expect(this.items.first()).toBeVisible();
  }

  async gotoTask(n: number): Promise<void> {
    await this.page.goto(`sql/${n}`);
    await expect(this.task).toBeVisible();
  }

  /** Opens the list and reads its tasks in page order: id and the number of the URL. */
  async readTasks(): Promise<{ id: string; n: number }[]> {
    await this.gotoList();
    return this.items.evaluateAll((rows: HTMLElement[]) =>
      rows.map(({ dataset }) => ({ id: dataset.key ?? '', n: Number(dataset.value) })),
    );
  }

  /** Below 1024 px opens the tab, above it everything is on the screen already. */
  async openTab(key: SqlTab): Promise<void> {
    if (this.page.viewportSize()!.width < WIDE) await this.tab(key).click();
  }

  /** Waits for the engine: the first start of a context downloads it. */
  async expectReady(): Promise<void> {
    await expect(this.run).toHaveAttribute('data-state', 'ready', ENGINE);
  }

  /** Writes the query and runs it; the caller asserts the result or the error. */
  async runQuery(sql: string): Promise<void> {
    await this.openTab('query');
    await this.editor.fill(sql);
    await this.expectReady();
    await this.run.click();
  }

  /** On a phone the answer field appears only after a query returned rows. */
  async submitAnswer(text: string | number): Promise<void> {
    await this.openTab('result');
    await this.answer.fill(String(text));
    await this.check.click();
  }

  /** The smallest side of any key on the screen, in CSS pixels. */
  smallestKeySide(): Promise<number> {
    return this.keys.evaluateAll((keys) =>
      Math.min(
        ...keys.flatMap((key) => {
          const { width, height } = key.getBoundingClientRect();
          return [width, height];
        }),
      ),
    );
  }

  /** How many pixels the page is wider than the window; 0 without a sideways scroll. */
  sidewaysScroll(): Promise<number> {
    return this.page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement;
      return scrollWidth - clientWidth;
    });
  }

  /** Waits for the failure screen (the app may reload the page once before it). */
  async expectFailed(): Promise<void> {
    await expect(this.fail).toBeVisible(ENGINE);
  }
}
