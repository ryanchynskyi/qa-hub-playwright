import { expect, type Locator, type Page } from '@playwright/test';
import {
  freezeClock,
  openBugLevel,
  readLevelProgress,
  type BugLevel,
  type Severity,
} from '../helpers/games';
import { byTestId } from '../helpers/locators';

/**
 * «Знайди баг», `/bug`: level list → brief (`/bug/<level>`) → play → result. Full screen, no shell.
 * Level 1 has 90 s; a report goes through the sheet (`sheet`): target, kind, severity.
 */
export class BugHuntPage {
  readonly list: Locator;
  /** `data-value` = levels cleared. */
  readonly progress: Locator;
  readonly brief: Locator;
  readonly briefSpecLines: Locator;
  readonly start: Locator;
  readonly play: Locator;
  /** `data-value` = seconds left, `data-state` ok / low. */
  readonly timer: Locator;
  readonly score: Locator;
  readonly found: Locator;
  readonly combo: Locator;
  readonly hint: Locator;
  readonly markers: Locator;
  readonly sheet: Locator;
  readonly sheetTarget: Locator;
  readonly kinds: Locator;
  readonly cancel: Locator;
  readonly submit: Locator;
  /** `data-state` found / false / already / hint. */
  readonly toast: Locator;
  readonly close: Locator;
  readonly closeDialog: Locator;
  readonly stay: Locator;
  readonly exit: Locator;
  /** `data-state` all / time. */
  readonly result: Locator;
  readonly resultFound: Locator;
  readonly resultScore: Locator;
  readonly foundBugs: Locator;
  readonly missedBugs: Locator;
  readonly retry: Locator;
  readonly back: Locator;

  constructor(readonly page: Page) {
    this.list = page.getByTestId('bughunt-list');
    this.progress = page.getByTestId('bughunt-progress');
    this.brief = page.getByTestId('bughunt-brief');
    // The lines of the spec have no test id of their own.
    this.briefSpecLines = page.getByTestId('bughunt-brief-spec').getByRole('listitem');
    this.start = page.getByTestId('bughunt-start');
    this.play = page.getByTestId('bughunt-play');
    this.timer = page.getByTestId('bughunt-timer');
    this.score = page.getByTestId('bughunt-score');
    this.found = page.getByTestId('bughunt-found');
    this.combo = page.getByTestId('bughunt-combo');
    this.hint = page.getByTestId('bughunt-hint');
    this.markers = page.getByTestId('bughunt-marker');
    this.sheet = page.getByTestId('bughunt-report');
    this.sheetTarget = page.getByTestId('bughunt-report-target');
    this.kinds = page.getByTestId('bughunt-kind');
    this.cancel = page.getByTestId('bughunt-cancel');
    this.submit = page.getByTestId('bughunt-submit');
    this.toast = page.getByTestId('bughunt-toast');
    this.close = page.getByTestId('bughunt-close');
    this.closeDialog = page.getByTestId('bughunt-close-dialog');
    this.stay = page.getByTestId('bughunt-close-stay');
    this.exit = page.getByTestId('bughunt-close-exit');
    this.result = page.getByTestId('bughunt-result');
    this.resultFound = page.getByTestId('bughunt-result-found');
    this.resultScore = page.getByTestId('bughunt-result-score');
    this.foundBugs = page.getByTestId('bughunt-bug');
    this.missedBugs = page.getByTestId('bughunt-missed');
    this.retry = page.getByTestId('bughunt-retry');
    this.back = page.getByTestId('bughunt-back');
  }

  level = (id: string) => byTestId(this.page, 'bughunt-level', id);
  kind = (key: string) => byTestId(this.page, 'bughunt-kind', key);
  severity = (key: Severity) => byTestId(this.page, 'bughunt-severity', key);
  /** A line of the result's breakdown; lines with 0 are absent and have no test id of their own. */
  breakdown = (key: 'found' | 'combo' | 'severity' | 'time' | 'false' | 'hints') =>
    this.page.getByTestId('bughunt-breakdown').locator(`[data-key="${key}"]`);

  /** Opens the brief of level 1 and returns the level with its answers. */
  async openBrief(): Promise<BugLevel> {
    const level = await openBugLevel(this.page, 'bug/signup-form');
    await expect(this.brief).toBeVisible();
    return level;
  }

  async startLevel(): Promise<BugLevel> {
    const level = await this.openBrief();
    await this.start.click();
    await expect(this.play).toBeVisible();
    return level;
  }

  /** Level 1 with a stopped clock: 90 s on the timer until `page.clock.runFor`. */
  async startFrozen(): Promise<BugLevel> {
    const level = await freezeClock(this.page, () => this.openBrief());
    await this.start.click();
    await expect(this.timer).toHaveAttribute('data-value', '90');
    return level;
  }

  /** Opens the report sheet of a node of the app, a console row or a request, by its id. */
  async openTarget(level: BugLevel, id: string): Promise<void> {
    const has = (rows: { id: string }[]) => rows.some((row) => row.id === id);
    if (has(level.console)) {
      await this.openTab('console');
      await byTestId(this.page, 'bughunt-console-row', id).click();
    } else if (has(level.network)) {
      await this.openTab('network');
      const row = byTestId(this.page, 'bughunt-network-row', id);
      // The row toggles its details; the report button is inside them.
      if ((await row.getAttribute('aria-expanded')) !== 'true') await row.click();
      await this.page.getByTestId('bughunt-network-report').click();
    } else {
      await byTestId(this.page, 'bughunt-node', id).click();
    }
    await expect(this.sheetTarget).toHaveAttribute('data-key', id);
  }

  /** Opens the report sheet of a node from its line in Elements. */
  async openElement(id: string): Promise<void> {
    await this.openTab('elements');
    await byTestId(this.page, 'bughunt-elements-row', id).click();
    await expect(this.sheet).toBeVisible();
  }

  async report(level: BugLevel, id: string, kind: string, severity: Severity): Promise<void> {
    await this.openTarget(level, id);
    await this.kind(kind).click();
    await this.severity(severity).click();
    await this.submit.click();
    await expect(this.sheet).toHaveCount(0);
  }

  /** Reports the i-th planted bug (0-based) with the right target, kind and severity. */
  async reportBug(level: BugLevel, i: number): Promise<void> {
    const bug = level.bugs[i]!;
    await this.report(level, bug.targets[0]!, bug.kind, bug.severity);
  }

  saved = () => readLevelProgress(this.page, 'qa-hub-bughunt-v1');

  private async openTab(key: 'console' | 'network' | 'elements'): Promise<void> {
    const tab = byTestId(this.page, 'bughunt-tab', key);
    await tab.click();
    await expect(tab).toHaveAttribute('data-state', 'selected');
  }
}
