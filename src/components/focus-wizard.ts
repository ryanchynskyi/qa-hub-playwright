import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';
import type { QuizPage } from '../pages/quiz-page';

/**
 * First visit (`focus-gate`, replaces the shell): the guest home, then, after the 5-question first
 * run, the focus wizard, and what the wizard leaves on the dashboard. Two steps: topics (folded
 * behind `focus-own-toggle`; `focus-next` is disabled until one is ticked), then level
 * (`focus-save`). `focus-skip` is on both steps of the first setup.
 * Steps change ~300 ms after a click: assert, never read.
 */
export class FocusWizard {
  readonly gate: Locator;
  readonly home: Locator;
  readonly homeStart: Locator;
  readonly firstRunSetup: Locator;
  readonly step: Locator;
  readonly next: Locator;
  readonly back: Locator;
  readonly save: Locator;
  readonly skip: Locator;
  readonly total: Locator;
  readonly skipped: Locator;
  /** «Обрати теми самостійно»: unfolds the topic list and the search, then is gone. */
  readonly ownToggle: Locator;
  readonly topics: Locator;
  readonly search: Locator;
  readonly topicsMore: Locator;
  /** Topics ticked on the topics step (`data-state` = on). */
  readonly ticked: Locator;
  readonly setupOpen: Locator;
  /** The setup itself on the home, and its heading (takes the focus when the setup opens). */
  readonly setup: Locator;
  readonly heading: Locator;

  constructor(readonly page: Page) {
    this.gate = page.getByTestId('focus-gate');
    this.home = page.getByTestId('guest-home');
    this.homeStart = byTestId(page, 'guest-home-start', 'hero');
    this.firstRunSetup = page.getByTestId('first-run-setup');
    this.step = page.getByTestId('focus-step');
    this.next = page.getByTestId('focus-next');
    this.back = page.getByTestId('focus-back');
    this.save = page.getByTestId('focus-save');
    this.skip = page.getByTestId('focus-skip');
    this.total = page.getByTestId('focus-total');
    this.skipped = page.getByTestId('focus-skipped');
    this.ownToggle = page.getByTestId('focus-own-toggle');
    this.topics = page.getByTestId('focus-topic');
    this.search = page.getByTestId('focus-search');
    this.topicsMore = page.getByTestId('focus-topics-more');
    this.ticked = page.locator('[data-testid="focus-topic"][data-state="on"]');
    this.setupOpen = page.getByTestId('focus-setup-open');
    this.setup = page.getByTestId('focus-setup');
    this.heading = this.setup.locator('#focus-h');
  }

  level = (key: 'junior' | 'middle' | 'senior') => byTestId(this.page, 'focus-level', key);
  topic = (id: string) => byTestId(this.page, 'focus-topic', id);

  /** Step 1: unfolds the topic list. */
  async openTopics(): Promise<void> {
    await this.ownToggle.click();
    await expect(this.topics.first()).toBeVisible();
  }

  /** Step 1 to step 2: ticks the first listed topic (or the given one) and clicks next. */
  async toLevelStep(topicId?: string): Promise<void> {
    await this.openTopics();
    await (topicId ? this.topic(topicId) : this.topics.first()).click();
    await this.next.click();
    await expect(this.step).toHaveAttribute('data-value', '2');
  }

  /** From the guest home: the first run (5 questions, all skipped), up to its results. */
  async finishFirstRun(quiz: QuizPage): Promise<void> {
    await this.homeStart.click();
    await expect(quiz.progress).toHaveAttribute('data-total', '5');
    for (let i = 0; i < 5; i++) {
      await quiz.skipQuestion();
      await quiz.goNext();
    }
    await expect(this.firstRunSetup).toBeVisible();
  }

  /**
   * The first run, then `first-run-setup` on its results. The wizard opens only this way: the app
   * keeps it in memory, not in storage.
   */
  async openAfterFirstRun(quiz: QuizPage): Promise<void> {
    await this.finishFirstRun(quiz);
    await this.firstRunSetup.click();
    await expect(this.step).toBeVisible();
  }
}
