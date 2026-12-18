import type { Locator, Page } from '@playwright/test';
import type { CourseSlug } from '../api/schemas';
import { attrs, byTestId } from '../helpers/locators';

/** The course summary, `/course/<slug>/done`; an unfinished course and a guest get the course page. */
export class CourseDonePage {
  readonly root: Locator;
  /** `data-value` right answers, `data-total` all; the text is «85%», on phones «127/149». */
  readonly score: Locator;
  /** `data-value` = XP of the course. */
  readonly xp: Locator;
  /** Desktop tiles: chapters, articles, cards. */
  readonly stats: Locator;
  /** One segment per chapter in course order; the app marks them with the classes `bad` and `ok` only. */
  readonly segments: Locator;
  /** Chapter rows: `data-value` / `data-total` the score, `data-state` fail or ok. */
  readonly rows: Locator;
  /** «Ще N розділів без помилок»: `data-value` = N. */
  readonly more: Locator;
  readonly recall: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('course-done');
    this.score = page.getByTestId('course-done-score');
    this.xp = page.getByTestId('course-done-xp');
    this.stats = page.getByTestId('course-done-stat');
    this.segments = this.root.locator('.cdone-seg > span');
    this.rows = page.getByTestId('course-done-chapter');
    this.more = page.getByTestId('course-done-more');
    this.recall = page.getByTestId('course-done-recall');
  }

  async goto(slug: CourseSlug = 'playwright'): Promise<void> {
    await this.page.goto(`course/${slug}/done`);
  }

  stat(key: 'chapters' | 'articles' | 'cards'): Locator {
    return byTestId(this.page, 'course-done-stat', key);
  }

  row(chapterId: string): Locator {
    return byTestId(this.page, 'course-done-chapter', chapterId);
  }

  /** Chapter ids of the rows on screen, in order. */
  rowIds(): Promise<string[]> {
    return attrs(this.rows, 'data-key');
  }

  /** For every chapter in course order: does its segment show mistakes. */
  badSegments(): Promise<boolean[]> {
    return this.segments.evaluateAll((els) => els.map((el) => el.classList.contains('bad')));
  }
}
