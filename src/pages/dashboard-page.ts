import { expect, type Locator, type Page } from '@playwright/test';
import type { CourseSlug } from '../api/schemas';
import { byTestId } from '../helpers/locators';

/**
 * Dashboard, `/dash` (also rendered at the root `/`): «Твій тиждень», or the start checklist for a
 * newcomer (no finished quiz and no finished plan day), or the eve / interview day card.
 */
export class DashboardPage {
  readonly root: Locator;
  readonly title: Locator;
  /** Start checklist of a newcomer; it replaces the week statistics and `addDate`. */
  readonly start: Locator;
  readonly startCount: Locator;
  readonly startSteps: Locator;
  /** The readiness block; with `accuracy`, `practiceDays` and `topics` it is the statistics. */
  readonly readiness: Locator;
  readonly readinessNumber: Locator;
  /** Quiz accuracy of the last 7 local days; `data-value` is empty (text «—») without answers. */
  readonly accuracy: Locator;
  /** Distinct days with practice in the last 7. */
  readonly practiceDays: Locator;
  /** Accuracy by topic over 14 days; `data-value` = number of rows. */
  readonly topics: Locator;
  /** At most 5 topics with ≥ 5 answers, strongest first; the last is `weak` below 70 %. */
  readonly topicRows: Locator;
  readonly statsLink: Locator;
  /** Yellow action block: `data-state` = `start`, `weak` or `plan` (today's plan day is to do). */
  readonly cta: Locator;
  readonly ctaGo: Locator;
  /** Plan days only: the row «Співбесіда … · План ›»; `data-value` = days to the interview. */
  readonly dateRow: Locator;
  /** Every plan day cell of `dateRow`, in date order. */
  readonly dayBlocks: Locator;
  /** «Учора без плану» after a missed day, with «Сьогодні 1 год» and «Лишити». */
  readonly planMissed: Locator;
  readonly planMissedHour: Locator;
  readonly planMissedKeep: Locator;
  readonly planMissedClose: Locator;
  readonly planMissedError: Locator;
  /** Interview day (`dash` `data-state=day`): the date line of the hero, text only. */
  readonly dayDate: Locator;
  /** Signed in, no active interview, not a newcomer: the «Додай дату співбесіди» tile. */
  readonly addDate: Locator;
  readonly addDateLink: Locator;
  /** «Продовжити курс»: `data-key` = course, `data-value` = chapter of the next step. */
  readonly continueCard: Locator;
  readonly continueGo: Locator;
  /** `data-value` = percent of the chapters done. */
  readonly continueBar: Locator;
  /** Every link of the page that starts a quick run; CSS, because they share no test id. */
  readonly quickLinks: Locator;
  /** The first load of the plan failed: the alert and its «Повторити». */
  readonly planError: Locator;
  readonly planRetry: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('dash');
    this.title = page.getByTestId('dash-title');
    this.start = page.getByTestId('dash-start');
    this.startCount = page.getByTestId('dash-start-count');
    this.startSteps = page.getByTestId('dash-start-step');
    this.readiness = page.getByTestId('dash-ready');
    this.readinessNumber = page.getByTestId('dash-readiness');
    this.accuracy = page.getByTestId('dash-acc');
    this.practiceDays = page.getByTestId('dash-days');
    this.topics = page.getByTestId('dash-topics');
    this.topicRows = page.getByTestId('dash-topic-row');
    this.statsLink = page.getByTestId('dash-stats-link');
    this.cta = page.getByTestId('dash-cta');
    this.ctaGo = page.getByTestId('dash-cta-go');
    this.dateRow = page.getByTestId('dash-date');
    this.dayBlocks = this.dateRow.getByTestId('dash-day');
    this.planMissed = page.getByTestId('plan-missed');
    this.planMissedHour = page.getByTestId('plan-missed-hour');
    this.planMissedKeep = page.getByTestId('plan-missed-keep');
    this.planMissedClose = page.getByTestId('plan-missed-close');
    this.planMissedError = page.getByTestId('plan-missed-error');
    this.dayDate = page.getByTestId('dash-day-date');
    this.addDate = page.getByTestId('dash-add-date');
    this.addDateLink = page.getByTestId('dash-add-date-link');
    this.continueCard = page.getByTestId('dash-continue');
    this.continueGo = page.getByTestId('dash-continue-go');
    this.continueBar = page.getByTestId('dash-continue-bar');
    this.quickLinks = this.root.locator('a[href*="quick=1"]');
    this.planError = page.getByTestId('dash-plan-error');
    this.planRetry = page.getByTestId('dash-plan-retry');
  }

  /** A plan day cell: `data-key` = date, `data-state` done/today/ahead (a missed day is `ahead`). */
  day(date: string): Locator {
    return byTestId(this.page, 'dash-day', date);
  }

  /** A row of the start checklist, `data-state` todo/done; `quiz` is always todo. */
  startStep(key: 'quiz' | 'topics' | 'date'): Locator {
    return byTestId(this.page, 'dash-start-step', key);
  }

  /** `[topic, percent, weak]` of every row of `topics`, in DOM order. */
  topicTable(): Promise<[topicId: string, pct: number, weak: boolean][]> {
    return this.topicRows.evaluateAll((rows) =>
      rows.map((row) => [
        row.getAttribute('data-key')!,
        Number(row.getAttribute('data-value')),
        row.getAttribute('data-state') === 'weak',
      ]),
    );
  }

  /**
   * Reloads the home and waits for the content of a started course: when that request fails the app
   * draws no card, and `expectNoContinue` would pass for the wrong reason.
   */
  async reloadWithCourse(slug: CourseSlug): Promise<void> {
    const [content] = await Promise.all([
      this.page.waitForResponse((res) => res.url().includes(`/content/course/${slug}`)),
      this.page.reload(),
    ]);
    expect(content.ok(), `content of the course ${slug}`).toBe(true);
  }

  /** The card is absent and is not about to appear; after `reloadWithCourse` if a course is started. */
  async expectNoContinue(): Promise<void> {
    await expect(this.cta).toBeVisible();
    // While the course loads its place is held by an element without a test id.
    await expect(this.root.locator('.wk-cc-wait')).toHaveCount(0);
    await expect(this.continueCard).toHaveCount(0);
  }

  async goto(): Promise<void> {
    // Relative to baseURL (which ends with '/'): works for any base path, local or prod.
    await this.page.goto('dash');
  }
}
