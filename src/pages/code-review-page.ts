import { expect, type Locator, type Page } from '@playwright/test';
import {
  freezeClock,
  openCodeLevel,
  readLevelProgress,
  type CodeLevel,
  type Severity,
} from '../helpers/games';
import { byTestId } from '../helpers/locators';

/**
 * «Рев'ю PR», `/pr`: list → brief (`/pr/<n>`) → play → result. Full screen, no shell. Every PR has
 * 120 s. A comment goes to a range of lines of the open file through the sheet (`sheet`).
 */
export class CodeReviewPage {
  readonly list: Locator;
  /** `data-value` = PRs cleared. */
  readonly progress: Locator;
  readonly brief: Locator;
  readonly briefFiles: Locator;
  readonly briefCount: Locator;
  readonly start: Locator;
  /** `data-state` phone / desktop. */
  readonly play: Locator;
  /** `data-value` = seconds left, `data-state` ok / low. */
  readonly timer: Locator;
  readonly score: Locator;
  readonly found: Locator;
  readonly combo: Locator;
  readonly hint: Locator;
  /** «+ Коментар» under the selected lines, desktop only. */
  readonly comment: Locator;
  /** The phone's dock: `data-value` = `<from>-<to>`, buttons to add the line above or below, and «Це проблема». */
  readonly dockLines: Locator;
  readonly extendUp: Locator;
  readonly extendDown: Locator;
  readonly dockReport: Locator;
  readonly sheet: Locator;
  readonly sheetTitle: Locator;
  readonly kinds: Locator;
  readonly submit: Locator;
  /** `data-state` found / false / already / hint. */
  readonly toast: Locator;
  /** Review comments under found lines of the open file. */
  readonly cards: Locator;
  readonly foundLines: Locator;
  readonly close: Locator;
  readonly closeDialog: Locator;
  readonly stay: Locator;
  readonly exit: Locator;
  /** `data-state` all / time. */
  readonly result: Locator;
  readonly resultFound: Locator;
  readonly resultScore: Locator;

  constructor(readonly page: Page) {
    this.list = page.getByTestId('cr-list');
    this.progress = page.getByTestId('cr-progress');
    this.brief = page.getByTestId('cr-brief');
    this.briefFiles = page.getByTestId('cr-brief-files');
    this.briefCount = page.getByTestId('cr-brief-count');
    this.start = page.getByTestId('cr-start');
    this.play = page.getByTestId('cr-play');
    this.timer = page.getByTestId('cr-timer');
    this.score = page.getByTestId('cr-score');
    this.found = page.getByTestId('cr-found');
    this.combo = page.getByTestId('cr-combo');
    this.hint = page.getByTestId('cr-hint');
    this.comment = page.getByTestId('cr-comment');
    this.dockLines = page.getByTestId('cr-dock-lines');
    this.extendUp = page.getByTestId('cr-extend-up');
    this.extendDown = page.getByTestId('cr-extend-down');
    this.dockReport = page.getByTestId('cr-report');
    this.sheet = page.getByTestId('cr-sheet');
    this.sheetTitle = page.getByTestId('cr-sheet-title');
    this.kinds = page.getByTestId('cr-kind');
    this.submit = page.getByTestId('cr-submit');
    this.toast = page.getByTestId('cr-toast');
    this.cards = page.getByTestId('cr-card');
    this.foundLines = page.locator('[data-testid="cr-line"][data-state="found"]');
    this.close = page.getByTestId('cr-close');
    this.closeDialog = page.getByTestId('cr-close-dialog');
    this.stay = page.getByTestId('cr-close-stay');
    this.exit = page.getByTestId('cr-close-exit');
    this.result = page.getByTestId('cr-result');
    this.resultFound = page.getByTestId('cr-result-found');
    this.resultScore = page.getByTestId('cr-result-score');
  }

  level = (id: string) => byTestId(this.page, 'cr-level', id);
  briefFile = (path: string) => byTestId(this.page, 'cr-brief-file', path);
  line = (file: string, n: number) => byTestId(this.page, 'cr-line', `${file}:${n}`);
  lineNumber = (file: string, n: number) => this.line(file, n).getByTestId('cr-line-number');
  kind = (key: string) => byTestId(this.page, 'cr-kind', key);
  severity = (key: Severity) => byTestId(this.page, 'cr-severity', key);
  card = (issueId: string) => byTestId(this.page, 'cr-card', issueId);
  cardDiff = (issueId: string) => this.card(issueId).getByTestId('cr-diff');
  cardKb = (issueId: string) => this.card(issueId).getByTestId('cr-kb');
  /** Problems on the result screen. */
  issues = (state: 'found' | 'missed') =>
    this.page.locator(`[data-testid="cr-issue"][data-state="${state}"]`);
  /** A line of the result's breakdown; lines with 0 are absent and have no test id of their own. */
  breakdown = (key: 'found' | 'combo' | 'severity' | 'time' | 'false' | 'hints') =>
    this.page.getByTestId('cr-breakdown').locator(`[data-key="${key}"]`);

  /** Opens the brief of PR 1 and returns the level with its answers. */
  async openBrief(): Promise<CodeLevel> {
    const level = await openCodeLevel(this.page, 'pr/1');
    await expect(this.brief).toBeVisible();
    return level;
  }

  async startLevel(): Promise<CodeLevel> {
    const level = await this.openBrief();
    await this.start.click();
    await expect(this.play).toBeVisible();
    return level;
  }

  /** PR 1 with a stopped clock: 120 s on the timer until `page.clock.runFor`. */
  async startFrozen(): Promise<CodeLevel> {
    const level = await freezeClock(this.page, () => this.openBrief());
    await this.start.click();
    await expect(this.timer).toHaveAttribute('data-value', '120');
    return level;
  }

  /** Desktop: opens the file in the left panel. */
  async openFile(file: string): Promise<void> {
    const row = byTestId(this.page, 'cr-file', file);
    await row.click();
    await expect(row).toHaveAttribute('data-state', 'selected');
  }

  /** Desktop: selects one line of a file. */
  async selectLine(file: string, n: number): Promise<void> {
    await this.openFile(file);
    await this.lineNumber(file, n).click();
    await expect(this.line(file, n)).toHaveAttribute('data-state', 'selected');
  }

  /** The problem's card stands between line `n` of the open file and the next line. */
  async expectCardUnderLine(issueId: string, file: string, n: number): Promise<void> {
    await expect
      .poll(async () => {
        const [line, card, next] = await Promise.all(
          [this.line(file, n), this.card(issueId), this.line(file, n + 1)].map((l) =>
            l.boundingBox(),
          ),
        );
        if (!line || !card || !next) return null;
        return {
          belowLine: card.y >= line.y + line.height,
          aboveNext: next.y >= card.y + card.height,
        };
      })
      .toEqual({ belowLine: true, aboveNext: true });
  }

  /** Fills and sends the open sheet. */
  async send(kind: string, severity: Severity): Promise<void> {
    await this.kind(kind).click();
    await this.severity(severity).click();
    await this.submit.click();
    await expect(this.sheet).toHaveCount(0);
  }

  async report(file: string, n: number, kind: string, severity: Severity): Promise<void> {
    await this.selectLine(file, n);
    await this.comment.click();
    await this.send(kind, severity);
  }

  /** Comments on the i-th planted problem (0-based) with the right line, kind and severity. */
  async reportIssue(level: CodeLevel, i: number): Promise<void> {
    const issue = level.issues[i]!;
    await this.report(issue.file, issue.lines[0]!, issue.kind, issue.severity);
  }

  saved = () => readLevelProgress(this.page, 'qa-hub-codereview-v1');
}
