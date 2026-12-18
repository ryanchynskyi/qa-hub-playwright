import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId, numberValue, removedId } from '../helpers/locators';

/**
 * Active Recall, `/recall`: setup (scope, presets, count) → session (one card at a time: front
 * with the question, reveal, back with the answer and three ratings «Не знаю / Частково / Знаю» sent as 1 / 3 / 5) → result. Card order in a
 * session is not fixed, so tests read the card id from `recall-card[data-key]`.
 */
export class RecallPage {
  readonly start: Locator;
  readonly hero: Locator;
  readonly caughtUp: Locator;
  /** «Налаштувати» on the caught-up page: opens the setup for this visit. */
  readonly caughtSetup: Locator;
  /** «До дашборду» on the caught-up page, a link to `/dash`. */
  readonly caughtDashboard: Locator;
  readonly know: Locator;
  readonly pool: Locator;
  readonly progress: Locator;
  readonly bar: Locator;
  readonly card: Locator;
  /** The card while its answer is hidden. */
  private readonly nextFront: Locator;
  readonly question: Locator;
  readonly reveal: Locator;
  readonly back: Locator;
  readonly answer: Locator;
  readonly rates: Locator;
  readonly finish: Locator;
  readonly done: Locator;
  /** «Детальніше: … →» link of the shown answer (key = chapter id). */
  readonly kbLink: Locator;
  readonly commentsOpen: Locator;
  readonly setup: Locator;
  /** Every h1 of the page (there must be exactly one); it is visually hidden and has no test id. */
  readonly h1: Locator;
  /**
   * Running text of the wide setup: none since the redesign removed the intro block (its old ids
   * are in `removedIntro`). The phone setup keeps one lead paragraph.
   */
  readonly intro: Locator;
  /** Ids of the intro block the redesign removed: subtitle, intro text and the settings button. */
  readonly removedIntro: Locator[];
  /** Phone setup: the how-to steps of the first session. No test id; the only list of the setup. */
  readonly howSteps: Locator;
  /** Phone setup: «Змінити», opens the presets, the due switch and the count. */
  readonly setToggle: Locator;
  readonly learning: Locator;
  /** Wide screens: the topic list beside the setup; phones have `picker` and `sheet`. */
  readonly topicList: Locator;
  /** The due switch (`role=switch`): due cards only within the scope. */
  readonly dueSwitch: Locator;
  /** Phones: the picker in the strip. */
  readonly picker: Locator;
  /** The sheet the picker opens. By role: its id has no row of its own in test-ids.md. */
  readonly sheet: Locator;
  /** Caught-up page: «Нові картки · N» starts N fresh cards (`data-value`). */
  readonly nextNew: Locator;
  /** Caught-up page: the quiz of the weakest tested topic (key = topic id). */
  readonly weakQuiz: Locator;
  /** Session / result header: key = topic, chapter id, `due` or `all`; state running / done. */
  readonly scope: Locator;
  /** Tag on the card: state `new` / `reviewed`, value = the last rating. */
  readonly last: Locator;
  /** «Прогрес по темах»: the whole block, absent until a card is rated. */
  readonly progressBlock: Locator;
  readonly progressRows: Locator;
  /** Value = different cards rated in the session. */
  readonly doneCount: Locator;
  readonly knowCount: Locator;
  /** Mean rating, for screen readers only. */
  readonly average: Locator;
  readonly xpGain: Locator;
  readonly verdict: Locator;
  readonly lowRows: Locator;
  readonly redo: Locator;
  readonly again: Locator;
  readonly toDashboard: Locator;
  readonly aiSoon: Locator;

  constructor(readonly page: Page) {
    this.start = page.getByTestId('recall-start');
    this.hero = page.getByTestId('recall-hero');
    this.caughtUp = page.getByTestId('recall-caught-up');
    this.caughtSetup = page.getByTestId('recall-caught-setup');
    this.caughtDashboard = page.getByTestId('recall-caught-dashboard');
    this.know = page.getByTestId('recall-know');
    this.pool = page.getByTestId('recall-pool');
    this.progress = page.getByTestId('recall-progress');
    this.bar = page.getByTestId('recall-bar').locator('span');
    this.card = page.getByTestId('recall-card');
    this.nextFront = page.locator('[data-testid="recall-card"][data-state="front"]');
    this.question = this.card.getByTestId('recall-front');
    this.reveal = page.getByTestId('recall-reveal');
    this.back = this.card.getByTestId('recall-back');
    this.answer = this.card.getByTestId('recall-answer');
    this.rates = page.getByTestId('recall-rate');
    this.finish = page.getByTestId('recall-finish');
    this.done = page.getByTestId('recall-done');
    this.kbLink = page.getByTestId('recall-kb-link');
    this.commentsOpen = page.getByTestId('comments-open');
    this.setup = page.getByTestId('recall-setup');
    this.h1 = page.getByRole('heading', { level: 1 });
    this.intro = this.setup.getByRole('paragraph');
    this.removedIntro = [
      removedId(page, 'recall-subtitle'),
      removedId(page, 'recall-intro'),
      removedId(page, 'recall-settings'),
    ];
    this.howSteps = this.setup.getByRole('listitem');
    this.setToggle = page.getByTestId('recall-set-toggle');
    this.learning = page.getByTestId('recall-learning');
    this.topicList = page.getByTestId('recall-topics');
    this.dueSwitch = byTestId(page, 'recall-topic', 'due');
    this.picker = page.getByTestId('recall-topic-picker');
    this.sheet = page.getByRole('dialog');
    this.nextNew = page.getByTestId('recall-next-new');
    this.weakQuiz = page.getByTestId('recall-weak-quiz');
    this.scope = page.getByTestId('recall-scope');
    this.last = page.getByTestId('recall-last');
    this.progressBlock = page.getByTestId('recall-progress-toggle');
    this.progressRows = page.getByTestId('recall-progress-row');
    this.doneCount = page.getByTestId('recall-done-count');
    this.knowCount = page.getByTestId('recall-know-count');
    this.average = page.getByTestId('recall-avg');
    this.xpGain = page.getByTestId('recall-xp-gain');
    this.verdict = page.getByTestId('recall-verdict');
    this.lowRows = page.getByTestId('recall-low-row');
    this.redo = page.getByTestId('recall-redo');
    this.again = page.getByTestId('recall-again');
    this.toDashboard = page.getByTestId('recall-dashboard');
    this.aiSoon = page.getByTestId('recall-ai-soon');
  }

  /** A topic row of the side list: key = topic id or `all`, `aria-pressed`. */
  topic(topicId: string): Locator {
    return byTestId(this.page, 'recall-topic', topicId);
  }

  rate(rating: number): Locator {
    return byTestId(this.page, 'recall-rate', rating);
  }

  /** The chapter's own row in the topic list, only on `/recall/ch/<id>`. */
  chapterRow(chapterId: string): Locator {
    return byTestId(this.page, 'recall-chapter', chapterId);
  }

  sheetTopic(topicId: string): Locator {
    return byTestId(this.sheet, 'recall-topic', topicId);
  }

  /** `data-state=on` is the chosen preset; value = its cards in the scope. */
  preset(key: 'core' | 'quick' | 'new' | 'all'): Locator {
    return byTestId(this.page, 'recall-preset', key);
  }

  count(key: '10' | '20' | 'all'): Locator {
    return byTestId(this.page, 'recall-count', key);
  }

  /** «Прогрес по темах»: value = rated cards, total = cards of the topic. */
  progressRow(topicId: string): Locator {
    return byTestId(this.page, 'recall-progress-row', topicId);
  }

  /** The topic name in its row: a link to the topic, state `weak` on the weakest one. */
  progressLink(topicId: string): Locator {
    return this.progressRow(topicId).getByTestId('recall-progress-link');
  }

  /** A row of the result's scale: value = cards rated so, total = cards of the session. */
  scale(key: 'know' | 'partly' | 'dontknow'): Locator {
    return byTestId(this.page, 'recall-result-scale', key);
  }

  lowRow(cardId: string): Locator {
    return byTestId(this.page, 'recall-low-row', cardId);
  }

  lowTheory(cardId: string): Locator {
    return this.lowRow(cardId).getByTestId('recall-low-theory');
  }

  /**
   * Opens a scope with a full load: `''`, `all`, `due`, a topic id or `ch/<chapterId>`. Waits for the setup or, with rated cards and none due, the caught-up page.
   */
  async goto(scope = ''): Promise<void> {
    await this.page.goto(scope ? `recall/${scope}` : 'recall');
    await expect(this.start.or(this.caughtUp)).toBeVisible();
  }

  /** Counters of the pool; the four add up to `total`, the cards of the scope. */
  async expectPool(counters: {
    total: number;
    fresh: number;
    due: number;
    learning: number;
    know: number;
  }): Promise<void> {
    await expect(this.pool).toHaveAttribute('data-value', String(counters.total));
    await expect(this.pool).toHaveAttribute('data-new', String(counters.fresh));
    await expect(this.pool).toHaveAttribute('data-due', String(counters.due));
    await expect(this.learning).toHaveAttribute('data-value', String(counters.learning));
    await expect(this.know).toHaveAttribute('data-value', String(counters.know));
  }

  /**
   * Starts a session with the default preset (core) and count 10 (the bar draws one segment per
   * card only up to 20 cards); waits for the first card's front. Returns the session size the
   * start button announced (`data-value`).
   */
  async startSession(): Promise<number> {
    await byTestId(this.page, 'recall-count', '10').click();
    const size = await numberValue(this.start);
    await this.start.click();
    await expect(this.card).toHaveAttribute('data-state', 'front');
    return size;
  }

  async currentCardId(): Promise<string> {
    const id = await this.card.getAttribute('data-key');
    if (!id) throw new Error('No recall card on screen');
    return id;
  }

  /** Shows the answer with the button, or with a key when `key` is given. */
  async showAnswer(key?: 'Space' | 'Enter'): Promise<void> {
    await (key ? this.page.keyboard.press(key) : this.reveal.click());
    await expect(this.card).toHaveAttribute('data-state', 'back');
  }

  /**
   * Rates the shown answer with the rating sent (1, 3 or 5): the button, or with `byKey` its key
   * (1, 2, 3 for ratings 1, 3, 5). Waits for the front of the next card or for the result view
   * after the last one; `recall-progress` counts different cards, so it may stay the same.
   */
  async rateCard(rating: number, byKey = false): Promise<void> {
    await (byKey ? this.page.keyboard.press(String((rating + 1) / 2)) : this.rate(rating).click());
    await expect(this.nextFront.or(this.done)).toBeVisible();
  }

  /** Shows and rates the card on screen; returns its id. */
  async rateNext(rating: number): Promise<string> {
    const id = await this.currentCardId();
    await this.showAnswer();
    await this.rateCard(rating);
    return id;
  }

  /**
   * Rates one card after another, then stops the session unless that was its last card; returns
   * the ids in the order shown.
   */
  async session(ratings: number[]): Promise<string[]> {
    const ids: string[] = [];
    for (const rating of ratings) ids.push(await this.rateNext(rating));
    if (await this.finish.isVisible()) await this.finish.click();
    await expect(this.done).toBeVisible();
    return ids;
  }
}
