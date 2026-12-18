import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

export type StatsTab = 'overview' | 'topics' | 'ach';
export type AchievementFilter = 'near' | 'unlocked' | 'all';

/** `/stats`: three tabs kept in `?tab=` (overview has none), for guests and accounts alike. */
export class StatsPage {
  /** `data-state` = empty, guest or user; `data-tab` = the open tab. */
  readonly root: Locator;
  /** Shown on phones only: the previous page, or the home when /stats was opened directly. */
  readonly back: Locator;
  readonly tiles: Locator;
  readonly xp: Locator;
  /** Accuracy of the finished runs; `data-value` is empty (text «—») without answers. */
  readonly accuracy: Locator;
  readonly streakBest: Locator;
  /** The current streak, visually hidden: assert the attribute, never visibility. */
  readonly streak: Locator;
  /** Mon..Sun: `data-key` = date, `data-value` = XP, `data-state` = past, today or future. */
  readonly weekDays: Locator;
  /** Estimated study time of the week: `data-value` in seconds, the text in minutes. */
  readonly time: Locator;
  /** Minutes against the last week, signed; absent when equal. */
  readonly timeDelta: Locator;
  /** `data-state` = weak or empty, `data-value` = number of weak chapters (3 rows at most). */
  readonly weak: Locator;
  readonly weakStart: Locator;
  readonly weakPicker: Locator;
  /** Weakest first: `data-key` = chapter, `data-value` = quiz accuracy. */
  readonly weakOptions: Locator;
  readonly emptyQuiz: Locator;
  readonly levelBar: Locator;
  readonly levelLeft: Locator;
  /** XP into the level, visually hidden. */
  readonly levelXp: Locator;
  readonly topics: Locator;
  /** `data-key` = topic, `data-badge`, `data-value` = accuracy, `data-state` started/unchecked. */
  readonly topicRows: Locator;
  readonly notChecked: Locator;
  /** Desktop only: at most 4 locked achievements that are at least halfway. */
  readonly nearItems: Locator;
  readonly allAchievements: Locator;
  readonly achievements: Locator;
  /** `data-value` = unlocked, `data-total` = all. */
  readonly counter: Locator;
  readonly rows: Locator;
  readonly descriptions: Locator;
  /** The name of each row. */
  readonly names: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('stats');
    this.back = page.getByTestId('stats-back');
    this.tiles = page.getByTestId('stats-tiles');
    this.xp = page.getByTestId('stats-xp');
    this.accuracy = page.getByTestId('stats-accuracy');
    this.streakBest = page.getByTestId('stats-streak-best');
    this.streak = page.getByTestId('stats-streak');
    this.weekDays = page.getByTestId('stats-week-day');
    this.time = page.getByTestId('stats-time');
    this.timeDelta = page.getByTestId('stats-time-delta');
    this.weak = page.getByTestId('stats-weak');
    this.weakStart = page.getByTestId('stats-weak-start');
    this.weakPicker = page.getByTestId('stats-weak-picker');
    this.weakOptions = this.weakPicker.getByTestId('stats-weak-option');
    // Its id is documented in the notes of another row only, so the id guard rejects it.
    this.emptyQuiz = this.weak.getByRole('link');
    this.levelBar = page.getByTestId('stats-level-bar');
    this.levelLeft = page.getByTestId('stats-level-left');
    this.levelXp = page.getByTestId('stats-level-xp');
    this.topics = page.getByTestId('stats-topics');
    this.topicRows = page.getByTestId('stats-topic');
    this.notChecked = page.getByTestId('stats-not-checked');
    this.nearItems = page.getByTestId('stats-near-item');
    this.allAchievements = page.getByTestId('stats-ach-all-link');
    this.achievements = page.getByTestId('achievements');
    this.counter = page.getByTestId('achievements-counter');
    this.rows = this.achievements.getByTestId('achievement');
    this.descriptions = this.achievements.getByTestId('achievement-desc');
    // The name has no test id: it is the only bold text of a row.
    this.names = this.rows.locator('b');
  }

  tab(key: StatsTab): Locator {
    return byTestId(this.page, 'stats-tab', key);
  }

  weekDay(date: string): Locator {
    return byTestId(this.page, 'stats-week-day', date);
  }

  weakOption(chapterId: string): Locator {
    return byTestId(this.weakPicker, 'stats-weak-option', chapterId);
  }

  topic(topicId: string): Locator {
    return byTestId(this.page, 'stats-topic', topicId);
  }

  /** The medal square of a topic: `data-key` = gold, silver, bronze or none. */
  medal(topicId: string): Locator {
    return this.topic(topicId).getByTestId('stats-topic-medal');
  }

  filter(key: AchievementFilter): Locator {
    return byTestId(this.page, 'achievements-filter-option', key);
  }

  /** `data-state` = locked or unlocked, `data-value` = current (not capped), `data-target`. */
  achievement(id: string): Locator {
    return byTestId(this.achievements, 'achievement', id);
  }

  /** The progress bar of a row: no test id, its fill is the inline width of the bar's only `i`. */
  achievementBar(id: string): Locator {
    return this.achievement(id).locator('.st-bx i');
  }

  async goto(tab: StatsTab = 'overview'): Promise<void> {
    await this.page.goto(tab === 'overview' ? 'stats' : `stats?tab=${tab}`);
    await expect(this.root).toHaveAttribute('data-tab', tab);
  }
}
