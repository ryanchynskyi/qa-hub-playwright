import { expect, type Locator, type Page } from '@playwright/test';
import type { ApiClient } from '../api/client';
import { env } from '../config/env';
import type { QuestionLevel } from '../api/schemas';
import { byTestId, numberValue } from '../helpers/locators';

export type QuizCount = '10' | '20' | 'all';
export type QuizPreset = 'quick' | 'new' | 'all';
export type Verdict = 'correct' | 'wrong' | 'skipped';

/**
 * Quiz, `/quiz/:sectionId`: setup (section; level and count behind `setupToggle`) → run (one question at a time) →
 * results. Clicking an option *is* the check: options stay `data-state=idle` until the server
 * answers, then the verdict appears.
 */
export class QuizPage {
  readonly root: Locator;
  readonly setupToggle: Locator;
  readonly start: Locator;
  readonly setup: Locator;
  /** Only while the filters are closed: `data-value` = questions that match them. */
  readonly setupSummary: Locator;
  /** "Only N match": the chosen count is above the filtered pool, `data-value` = N. */
  readonly countNote: Locator;
  readonly groupAll: Locator;
  /** Phone: opens the sheet with `groupAll` and `group()`. */
  readonly chapterPicker: Locator;
  /** The tiles: `data-value` total, `data-passed`, `data-failed` (skipped too), `data-new`. */
  readonly stats: Locator;
  /** «Слабкі місця»: the fourth preset, with a test id of its own. */
  readonly startWeak: Locator;
  readonly attempts: Locator;
  readonly attempt: Locator;
  /** Opens the popover with `wipe`, which takes two clicks (`data-state` idle → armed). */
  readonly menu: Locator;
  readonly wipe: Locator;
  /** The thumbs under a verdict: `data-state` none, up or down. */
  readonly rating: Locator;
  readonly rateUp: Locator;
  readonly rateDown: Locator;
  readonly ratingError: Locator;
  readonly question: Locator;
  readonly questionText: Locator;
  /** The check failed (`role=alert`). */
  readonly error: Locator;
  /** «Питання видалено»: the server no longer knows the question, the run went on without it. */
  readonly removed: Locator;
  /** What a screen reader hears after the answer; no test id. */
  readonly liveRegion: Locator;
  /** «Мій фокус» / «Усі теми» above the topic list; only with an active focus, on wide screens. */
  readonly topicTabs: Locator;
  /** Phone: opens the sheet of topics, which has a search field. */
  readonly topicPicker: Locator;
  readonly sheetSearch: Locator;
  readonly options: Locator;
  readonly verdict: Locator;
  readonly xpGain: Locator;
  readonly next: Locator;
  readonly skip: Locator;
  readonly progress: Locator;
  readonly results: Locator;
  readonly resultPercent: Locator;
  readonly resultBonus: Locator;
  readonly resultPassed: Locator;
  readonly resultFailed: Locator;
  readonly resultSkipped: Locator;
  readonly resultTotal: Locator;
  readonly feedback: Locator;
  readonly stat: Locator;
  readonly commentsOpen: Locator;
  readonly finish: Locator;
  /** The cross of the full-screen run and its results (the frame covers the rail): to the home. */
  readonly exit: Locator;
  readonly counts: Locator;
  readonly redo: Locator;
  readonly review: Locator;
  readonly reviewView: Locator;
  readonly resultRows: Locator;
  readonly resultMisses: Locator;
  readonly resultRecall: Locator;
  /** «РЕАЛЬНО ПИТАЛИ · N РАЗІВ» (≥ 3 users, guests too): `data-value` = N; and the note under it. */
  readonly askedTag: Locator;
  readonly askedNote: Locator;
  /** Setup screen after a reload in the middle of a run: `data-value` answered, `data-total`. */
  readonly resume: Locator;
  readonly resumeContinue: Locator;
  readonly resumeDiscard: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('quiz-view');
    this.setupToggle = page.getByTestId('quiz-setup-toggle');
    this.start = page.getByTestId('quiz-start');
    this.setup = page.getByTestId('quiz-setup');
    this.setupSummary = page.getByTestId('quiz-setup-summary');
    this.countNote = page.getByTestId('quiz-count-note');
    this.groupAll = page.getByTestId('quiz-group-all');
    this.chapterPicker = page.getByTestId('quiz-chapter-picker');
    this.stats = page.getByTestId('quiz-stats');
    this.startWeak = page.getByTestId('quiz-start-weak');
    this.attempts = page.getByTestId('quiz-attempts');
    this.attempt = page.getByTestId('quiz-attempt');
    this.menu = page.getByTestId('quiz-menu');
    this.wipe = page.getByTestId('quiz-wipe');
    this.question = page.getByTestId('question');
    this.questionText = this.question.getByTestId('quiz-question-text');
    this.error = page.getByTestId('quiz-error');
    this.removed = page.getByTestId('quiz-question-removed');
    this.liveRegion = this.question.locator('[aria-live="polite"]');
    this.topicTabs = page.getByTestId('quiz-topic-tab');
    this.topicPicker = page.getByTestId('quiz-topic-picker');
    this.sheetSearch = page.getByTestId('quiz-sheet-search');
    this.options = this.question.getByTestId('quiz-option');
    this.verdict = this.question.getByTestId('quiz-verdict');
    this.rating = this.question.getByTestId('quiz-rating');
    this.rateUp = this.rating.getByTestId('quiz-rate-up');
    this.rateDown = this.rating.getByTestId('quiz-rate-down');
    this.ratingError = this.rating.getByTestId('quiz-rating-error');
    this.xpGain = this.question.getByTestId('quiz-xp-gain');
    this.next = page.getByTestId('quiz-next');
    this.skip = page.getByTestId('quiz-skip');
    this.progress = page.getByTestId('quiz-progress');
    this.results = page.getByTestId('results');
    this.resultPercent = page.getByTestId('quiz-result-percent');
    this.resultBonus = page.getByTestId('quiz-result-bonus');
    this.resultPassed = page.getByTestId('quiz-result-passed');
    this.resultFailed = page.getByTestId('quiz-result-failed');
    this.resultSkipped = page.getByTestId('quiz-result-skipped');
    this.resultTotal = page.getByTestId('quiz-result-total');
    this.feedback = page.getByTestId('quiz-feedback');
    this.stat = this.feedback.getByTestId('quiz-stat');
    this.commentsOpen = page.getByTestId('comments-open');
    this.finish = page.getByTestId('quiz-finish');
    this.exit = page.getByTestId('quiz-exit');
    this.counts = page.getByTestId('quiz-counts');
    this.redo = page.getByTestId('quiz-redo');
    this.review = page.getByTestId('quiz-review');
    this.reviewView = page.getByTestId('quiz-review-view');
    this.resultRows = page.getByTestId('quiz-result-row');
    this.resultMisses = page.getByTestId('quiz-result-miss');
    this.resultRecall = page.getByTestId('quiz-result-recall');
    this.askedTag = page.getByTestId('quiz-asked-tag');
    this.askedNote = page.getByTestId('quiz-asked-note');
    this.resume = page.getByTestId('quiz-resume');
    this.resumeContinue = page.getByTestId('quiz-resume-continue');
    this.resumeDiscard = page.getByTestId('quiz-resume-discard');
  }

  section(sectionId: string): Locator {
    return byTestId(this.page, 'quiz-section', sectionId);
  }

  /** `focus`: up to the level of the focus, only with an active one. */
  level(key: QuestionLevel | 'all' | 'focus'): Locator {
    return byTestId(this.page, 'quiz-level', key);
  }

  count(key: QuizCount): Locator {
    return byTestId(this.page, 'quiz-count', key);
  }

  /** A chapter filter by its place among the section's groups (`groupsOf`). */
  group(index: number): Locator {
    return byTestId(this.page, 'quiz-group', index);
  }

  preset(key: QuizPreset): Locator {
    return byTestId(this.page, 'quiz-preset', key);
  }

  /** The filters sit behind the toggle, closed on every mount. */
  async openFilters(): Promise<void> {
    await expect(this.setupToggle).toHaveAttribute('data-state', 'closed');
    await this.setupToggle.click();
    await expect(this.setupToggle).toHaveAttribute('data-state', 'open');
  }

  async closeFilters(): Promise<void> {
    await expect(this.setupToggle).toHaveAttribute('data-state', 'open');
    await this.setupToggle.click();
    await expect(this.setupToggle).toHaveAttribute('data-state', 'closed');
  }

  /** The last runs as `right/answered`, in screen order. */
  attemptScores(): Promise<string[]> {
    return this.attempt.evaluateAll((runs) =>
      runs.map((run) => `${run.getAttribute('data-value')}/${run.getAttribute('data-total')}`),
    );
  }

  option(index: number): Locator {
    return byTestId(this.question, 'quiz-option', index);
  }

  /** Option at a screen position, 1-based: the order digit keys use (stored keys are shuffled). */
  optionAt(position: number): Locator {
    return this.options.nth(position - 1);
  }

  resultScale(key: 'pass' | 'fail' | 'skipped'): Locator {
    return byTestId(this.page, 'quiz-result-scale', key);
  }

  resultMiss(questionId: string): Locator {
    return byTestId(this.page, 'quiz-result-miss', questionId);
  }

  /** Only the first review item starts open (`data-open`); its head button has no test id. */
  async openMiss(questionId: string): Promise<void> {
    const miss = this.resultMiss(questionId);
    await miss.getByRole('button').first().click();
    await expect(miss).toHaveAttribute('data-open', 'true');
  }

  /** Options of the current question in a state: `idle` before the verdict, then `correct|wrong`. */
  optionsInState(state: 'idle' | 'correct' | 'wrong'): Locator {
    return this.question.locator(`[data-testid="quiz-option"][data-state="${state}"]`);
  }

  async goto(sectionId: string): Promise<void> {
    await this.page.goto(`quiz/${sectionId}`);
    // Not the section tab: phones have none.
    await expect(this.setup).toHaveAttribute('data-key', sectionId);
  }

  /** `?quick=1`: a run starts at once, without the setup screen. */
  async gotoQuick(sectionId: string): Promise<void> {
    await this.page.goto(`quiz/${sectionId}?quick=1`);
    await expect(this.question).toBeVisible();
  }

  /** The same address inside the running app: a `goto` would reload and drop the run in memory. */
  async openQuickInApp(sectionId: string): Promise<void> {
    await this.page.evaluate(
      (url) => {
        history.pushState(null, '', url);
        dispatchEvent(new PopStateEvent('popstate'));
      },
      new URL(`quiz/${sectionId}?quick=1`, env.baseURL).href,
    );
    // The app takes the parameter off the URL once it has handled it.
    await expect(this.page).toHaveURL(new RegExp(`/quiz/${sectionId}$`));
  }

  async startRun(count: QuizCount = '10'): Promise<void> {
    // The count filter sits behind the setup toggle (closed on every mount).
    if ((await this.setupToggle.getAttribute('data-state')) === 'closed')
      await this.setupToggle.click();
    await this.count(count).click();
    await this.start.click();
    await expect(this.question).toBeVisible();
  }

  async currentQuestionId(): Promise<string> {
    const id = await this.question.getAttribute('data-key');
    if (!id) throw new Error('No question on screen');
    return id;
  }

  /** Clicks an option by its stored index (`data-key`; display order is shuffled) and waits for the verdict. */
  async answer(index: number): Promise<Verdict> {
    await this.option(index).click();
    await expect(this.verdict).toBeVisible();
    return (await this.verdict.getAttribute('data-state')) as Verdict;
  }

  /** Answers the current question correctly: asks the API for the right index (records nothing). */
  async answerCorrectly(api: ApiClient): Promise<void> {
    const index = await api.correctIndex(await this.currentQuestionId());
    await expect.soft(this.option(index)).toHaveAttribute('data-state', 'idle');
    const verdict = await this.answer(index);
    expect(verdict, 'verdict after the correct option').toBe('correct');
  }

  /** Answers the current question wrong; returns the stored index of the chosen option. */
  async answerWrong(api: ApiClient): Promise<number> {
    const index = (await api.correctIndex(await this.currentQuestionId())) === 0 ? 1 : 0;
    const verdict = await this.answer(index);
    expect(verdict, 'verdict after a wrong option').toBe('wrong');
    return index;
  }

  /**
   * Answers the questions of a started run one after another, `true` = correct, and returns their
   * ids. Stays on the last verdict, so the caller decides whether to go on or finish.
   */
  async answerSeries(api: ApiClient, correct: boolean[]): Promise<string[]> {
    const ids: string[] = [];
    for (const [i, right] of correct.entries()) {
      if (i > 0) await this.goNext();
      ids.push(await this.currentQuestionId());
      await (right ? this.answerCorrectly(api) : this.answerWrong(api));
    }
    return ids;
  }

  async skipQuestion(): Promise<void> {
    await this.skip.click();
    await expect(this.verdict).toHaveAttribute('data-state', 'skipped');
  }

  /** Ends the run early: the results count only the questions answered so far. */
  async finishRun(): Promise<void> {
    await this.finish.click();
    await expect(this.results).toBeVisible();
  }

  /** Opens the review of Fail and Skipped from the results ("Розібрати N"). */
  async openReview(): Promise<void> {
    await this.review.click();
    await expect(this.reviewView).toBeVisible();
  }

  /** XP shown for the current answer; the element exists only when the gain is above 0. */
  async shownXpGain(): Promise<number> {
    return (await this.xpGain.count()) ? numberValue(this.xpGain) : 0;
  }

  /**
   * Skips questions of a started run until `questionId` is on screen (the order is random, so a
   * loop over one known target, not a retry). Returns how many skipped questions showed
   * `quiz-asked-tag`; throws if the run ends first.
   */
  async seek(questionId: string): Promise<number> {
    let tagged = 0;
    while ((await this.currentQuestionId()) !== questionId) {
      tagged += await this.askedTag.count();
      await this.skipQuestion();
      await this.goNext();
      if (await this.results.isVisible()) throw new Error(`${questionId} is not in the run`);
    }
    return tagged;
  }

  /** Goes to the next question (or to the results after the last one) and waits for the change. */
  async goNext(): Promise<void> {
    const before = await numberValue(this.progress);
    const total = await numberValue(this.progress, 'data-total');
    await this.next.click();
    if (before < total) {
      await expect(this.progress).toHaveAttribute('data-value', String(before + 1));
    } else {
      await expect(this.results).toBeVisible();
    }
  }
}
