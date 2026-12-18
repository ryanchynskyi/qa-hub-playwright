import { expect, type Locator, type Page } from '@playwright/test';
import { AdminBugReports } from '../api/schemas';
import { env } from '../config/env';
import { byTestId } from '../helpers/locators';
import { recordUrls } from '../helpers/network';

export type AdminTabKey = 'overview' | 'courses' | 'analytics' | 'inbox' | 'content' | 'bans';
export type AdminPeriod = 7 | 30 | 90;
export type RatingsSort = 'down' | 'up' | 'recent';

/**
 * `/admin`: the tabs, the period and the Інбокс tab. The inbox lists and counters are shared
 * with parallel tests, so tests find their own row. A row's body (toggle, reply form, images) exists
 * only while it is expanded: `expand`.
 */
export class AdminPage {
  readonly root: Locator;
  readonly bugs: Locator;
  readonly bugsCount: Locator;
  readonly bugError: Locator;
  /** Guest prompt and its link; `forbidden` is the 403 alert for a signed-in non-admin. */
  readonly signIn: Locator;
  readonly signInLink: Locator;
  readonly forbidden: Locator;
  readonly kpis: Locator;
  /** Inbox counter cards. */
  readonly bugsCard: Locator;
  readonly feedbackCard: Locator;
  /** The active tab's content, `data-key` = the tab. */
  readonly panel: Locator;
  /** Desktop: one button per period. Phone: the select. The other one is hidden by CSS. */
  readonly periodButtons: Locator;
  readonly periodSelect: Locator;
  readonly search: Locator;
  /** `open` (default) | `done` | `all`. */
  readonly status: Locator;
  readonly inboxRows: Locator;
  readonly inboxEmpty: Locator;
  /** Closes the ticked rows: tick only the test's own ones. */
  readonly closeSelected: Locator;
  /** Actions of the expanded row; one row is open at a time. */
  readonly feedbackToggle: Locator;
  readonly commentContext: Locator;
  readonly commentDelete: Locator;
  readonly commentBan: Locator;
  /** Контент: votes on questions; `data-state` of the table = the sort. */
  readonly ratings: Locator;
  readonly ratingsTable: Locator;
  readonly ratingRows: Locator;
  readonly ratingsEmpty: Locator;
  /** Бани: `data-value` = how many. */
  readonly bans: Locator;
  readonly banRows: Locator;
  readonly bansEmpty: Locator;
  /** Огляд: `data-value` = visitors with an open tab; the card comes with a request of its own. */
  readonly online: Locator;
  /** The first block of the open tab, whichever it is. */
  readonly firstBlock: Locator;
  /** Аналітика: leads out of the machine, do not click it. */
  readonly umamiLink: Locator;

  constructor(readonly page: Page) {
    this.root = page.getByTestId('admin');
    this.bugs = page.getByTestId('admin-bug');
    this.bugsCount = page.getByTestId('admin-bugs-count');
    this.bugError = page.getByTestId('admin-bug-error');
    this.signIn = page.getByTestId('admin-signin');
    this.signInLink = page.getByTestId('admin-signin-link');
    this.forbidden = page.getByTestId('admin-forbidden');
    this.kpis = page.getByTestId('admin-kpis');
    this.bugsCard = page.getByTestId('admin-bugs');
    this.feedbackCard = page.getByTestId('admin-feedback');
    this.panel = page.getByTestId('admin-panel');
    this.periodButtons = page.getByTestId('admin-period');
    this.periodSelect = page.getByTestId('admin-period-select');
    this.search = page.getByTestId('admin-inbox-search');
    this.status = page.getByTestId('admin-inbox-status');
    this.inboxRows = page.getByTestId('admin-inbox-item');
    this.inboxEmpty = page.getByTestId('admin-inbox-empty');
    this.closeSelected = page.getByTestId('admin-inbox-close-selected');
    this.feedbackToggle = page.getByTestId('admin-feedback-toggle');
    this.commentContext = page.getByTestId('admin-comment-context');
    this.commentDelete = page.getByTestId('admin-comment-delete');
    this.commentBan = page.getByTestId('admin-comment-ban');
    this.ratings = page.getByTestId('admin-ratings');
    this.ratingsTable = page.getByTestId('admin-ratings-table');
    this.ratingRows = page.getByTestId('admin-rating-item');
    this.ratingsEmpty = page.getByTestId('admin-ratings-empty');
    this.bans = page.getByTestId('admin-chat-bans');
    this.banRows = page.getByTestId('admin-chat-ban');
    this.bansEmpty = page.getByTestId('admin-chat-bans-empty');
    this.online = page.getByTestId('admin-online');
    this.firstBlock = this.panel.locator('[data-testid]').first();
    this.umamiLink = page.getByTestId('admin-umami-link');
  }

  /** Opens `/admin` with this query (`?tab=inbox`); the tab itself is for the test to assert. */
  async open(query = ''): Promise<void> {
    await this.page.goto(`admin${query}`);
    await expect(this.root).toBeVisible();
  }

  tab(key: AdminTabKey): Locator {
    return byTestId(this.page, 'admin-tab', key);
  }

  period(days: AdminPeriod): Locator {
    return this.page.locator(`[data-testid="admin-period"][data-value="${days}"]`);
  }

  /**
   * A block only this tab has: the panel's `data-key` names the tab, not what is drawn in it. Курси
   * has none of its own (the table is also on Огляд, a course funnel on Аналітика), but has both.
   */
  tabContent(key: AdminTabKey): Locator {
    return {
      overview: this.kpis,
      courses: this.panel
        .filter({ has: this.page.getByTestId('admin-courses') })
        .filter({ has: this.page.locator('[data-testid="admin-funnel"][data-key^="course-"]') }),
      analytics: byTestId(this.page, 'admin-funnel', 'recall'),
      inbox: this.page.getByTestId('admin-inbox'),
      content: this.page.getByTestId('admin-content'),
      bans: this.page.getByTestId('admin-chat-bans'),
    }[key];
  }

  /** Reads the `days` of every stats request the page has sent since this call, in their order. */
  recordPeriods(): () => (string | null)[] {
    const urls = recordUrls(this.page, '/admin/stats');
    return () => urls.map((url) => new URL(url).searchParams.get('days'));
  }

  /** Sideways scroll of the tab strip, and how far the page itself overflows the screen. */
  async tabStrip(): Promise<{ overflow: number; scrollLeft: number; pageOverflow: number }> {
    return this.tab('overview').evaluate((tab) => {
      const strip = tab.parentElement!;
      const page = document.documentElement;
      return {
        overflow: strip.scrollWidth - strip.clientWidth,
        scrollLeft: strip.scrollLeft,
        pageOverflow: page.scrollWidth - page.clientWidth,
      };
    });
  }

  /** A finger or a trackpad moves the strip; a click would scroll it even with `overflow: hidden`. */
  async swipeTabs(): Promise<void> {
    await this.tab('overview').hover();
    await this.page.mouse.wheel(200, 0);
  }

  /** Votes of all time: `data-value` of the tile. */
  ratingsTotal(key: 'up' | 'down' | 'questions'): Locator {
    return this.page.getByTestId(`admin-ratings-${key}`);
  }

  ratingsSort(key: RatingsSort): Locator {
    return byTestId(this.page, 'admin-ratings-sort', key);
  }

  /**
   * A question's row: `data-value` = up, `data-total` = down; `text` has the full text as `title`
   * (its first cell, which has no test id).
   */
  ratingRow(questionId: string) {
    const root = byTestId(this.page, 'admin-rating-item', questionId);
    return { root, text: root.locator('td').first() };
  }

  /** A tile of the Inbox's feedback card: average rating, open and all. */
  feedbackTile(key: 'avg' | 'open' | 'submitted'): Locator {
    return this.page.getByTestId(`admin-feedback-${key}`);
  }

  /** A banned account. */
  ban(userId: string) {
    const root = byTestId(this.bans, 'admin-chat-ban', userId);
    return { root, unban: root.getByTestId('admin-chat-unban') };
  }

  /** The three counts of «Онлайн зараз», read at once: the card refreshes every 30 s. */
  onlineCounts(): Promise<{ total: number; guests: number; users: number }> {
    return this.online.evaluate((card) => {
      const value = (el: Element | null) => Number(el!.getAttribute('data-value'));
      return {
        total: value(card),
        guests: value(card.querySelector('[data-testid="admin-online-guests"]')),
        users: value(card.querySelector('[data-testid="admin-online-users"]')),
      };
    });
  }

  /** A card of Огляд that leads to the Inbox; `data-value` = its count. */
  attention(key: 'bugs' | 'feedback' | 'comments'): Locator {
    return byTestId(this.page, 'admin-attention', key);
  }

  /** The rows of a funnel (`activation`), the line of its biggest drop and the step right under it. */
  funnel(key: string) {
    const root = byTestId(this.page, 'admin-funnel', key);
    return {
      steps: root.getByTestId('admin-funnel-step'),
      drop: root.getByTestId('admin-funnel-drop'),
      stepAfterDrop: root.locator(
        '[data-testid="admin-funnel-drop"] + [data-testid="admin-funnel-step"]',
      ),
    };
  }

  /** From now on the list of votes has only these questions, in the order the server gave them. */
  async scopeRatingsTo(questionIds: string[]): Promise<void> {
    await this.override('admin/question-ratings*', (body: { items: { questionId: string }[] }) => ({
      ...body,
      items: body.items.filter((item) => questionIds.includes(item.questionId)),
    }));
  }

  /** No votes in the list, and these totals: the shared database always has other tests' votes. */
  async overrideRatings(totals: { up: number; down: number; questions: number }): Promise<void> {
    const change = (body: object) => ({ ...body, totals, items: [] });
    await this.override('admin/question-ratings*', change);
  }

  /** The counters above the Inbox; the rows stay the server's. A later call wins. */
  async overrideFeedback(counts: {
    total: number;
    open: number;
    averageRating: number | null;
  }): Promise<void> {
    await this.override('admin/feedback', (body: object) => ({ ...body, ...counts }));
  }

  /** Nobody is banned: parallel tests ban accounts of their own. */
  async overrideBans(): Promise<void> {
    await this.override('admin/chat/bans', () => []);
  }

  /** Counts of Огляд no shared database can promise; steps and everything else are the server's. */
  async overrideStats(change: {
    attention?: { openBugs: number; feedbackNoReply: number; commentsDay: number };
    /** Counts of the activation funnel, in the order of its steps. */
    activation?: number[];
  }): Promise<void> {
    type Stats = {
      attention: object;
      funnels: { key: string; steps: { key: string; count: number }[] }[];
    };
    await this.override('admin/stats*', (stats: Stats) => ({
      ...stats,
      attention: { ...stats.attention, ...change.attention },
      funnels: stats.funnels.map((funnel) => ({
        ...funnel,
        steps: funnel.steps.map((step, i) => ({
          ...step,
          count: (funnel.key === 'activation' ? change.activation?.[i] : undefined) ?? step.count,
        })),
      })),
    }));
  }

  /** Passes the real answer of an API path through `change`, for this page only. */
  private async override<T>(path: string, change: (body: T) => unknown): Promise<void> {
    await this.page.route(`${env.apiURL}${path}`, async (route) => {
      if (route.request().method() !== 'GET') return route.fallback();
      const response = await route.fetch();
      await route.fulfill({ response, json: change((await response.json()) as T) });
    });
  }

  /** Opens the inbox narrowed to the rows with `marker`; the status stays at its default, `open`. */
  async openInbox(marker: string): Promise<void> {
    await this.open('?tab=inbox');
    await this.search.fill(marker);
  }

  /**
   * From now on this page gets only the rows whose text has `marker`, out of the real lists. The
   * chips count every loaded row (the search does not narrow them), and parallel tests write rows.
   */
  async scopeInboxTo(marker: string): Promise<void> {
    const lists = /\/admin\/(bug-reports|feedback|comments|asked)(\?|$)/;
    await this.page.route(lists, async (route) => {
      if (route.request().method() !== 'GET') return route.fallback();
      const response = await route.fetch();
      const list = (await response.json()) as { items: { text: string }[]; nextCursor?: unknown };
      const items = list.items.filter((item) => item.text.includes(marker));
      const next = 'nextCursor' in list ? { nextCursor: null } : {};
      await route.fulfill({ response, json: { ...list, ...next, items } });
    });
  }

  /**
   * One inbox row. Bug and comment ids are both numbers, so the kind is part of the key. `item` is
   * the row with its expanded body; a comment's has no test id.
   */
  row(kind: 'bug' | 'feedback' | 'comment', id: number | string) {
    const head = this.page.locator(
      `[data-testid="admin-inbox-item"][data-value="${kind}"][data-key="${id}"]`,
    );
    return {
      head,
      item: this.page.locator('li').filter({ has: head }),
      toggle: head.getByTestId('admin-inbox-toggle'),
      select: head.getByTestId('admin-inbox-select'),
    };
  }

  /** `kind:id` of the shown rows, in their order. */
  rowKeys(): Promise<string[]> {
    return this.inboxRows.evaluateAll((rows) =>
      rows.map((row) => `${row.getAttribute('data-value')}:${row.getAttribute('data-key')}`),
    );
  }

  /** The counts on the chips, in the order all, bug, feedback, comment, asked. */
  chipCounts(): Promise<number[]> {
    return this.page
      .getByTestId('admin-inbox-filter')
      .evaluateAll((chips) => chips.map((chip) => Number(chip.getAttribute('data-value'))));
  }

  /**
   * Nothing polls the lists, so a fresh load of the inbox is the deterministic way to get new rows.
   * Status `all`: a row marked done leaves the default (`open`) list. `root` proves the page only:
   * assert a row before any absence check.
   */
  async reload(): Promise<void> {
    await this.page.goto('admin?tab=inbox');
    await expect(this.root).toBeVisible();
    await this.page.getByTestId('admin-inbox-status').selectOption('all');
  }

  /** Opens a bug or feedback row; its body ids exist only while it is expanded. */
  async expand(row: Locator): Promise<void> {
    const toggle = row.getByTestId('admin-inbox-toggle');
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  }

  /** A KPI tile, key `users-total`, `dau`, …; `data-value` = the raw number. */
  kpi(key: string): Locator {
    return byTestId(this.page, 'admin-kpi', key);
  }

  bug(id: number): Locator {
    return byTestId(this.page, 'admin-bug', id);
  }

  bugToggle(id: number): Locator {
    return this.bug(id).getByTestId('admin-bug-toggle');
  }

  /**
   * Toggles a report and returns the list the page re-fetched and rendered: the counter is
   * database-wide, so this response is its only oracle while other tests write reports.
   */
  async toggleBug(id: number): Promise<AdminBugReports> {
    await this.expand(this.bug(id));
    const listed = this.page.waitForResponse(
      (res) => res.url().endsWith('/admin/bug-reports') && res.request().method() === 'GET',
    );
    await this.bugToggle(id).click();
    return AdminBugReports.parse(await (await listed).json());
  }

  /** An item's `data-key` is a UUID; the number the user sees is on its child. */
  feedbackItem(number: number): Locator {
    const mark = this.page.locator(`[data-testid="admin-feedback-number"][data-value="${number}"]`);
    return this.page.getByTestId('admin-feedback-item').filter({ has: mark });
  }

  /** The reply controls of one feedback item. */
  feedbackReply(number: number) {
    const item = this.feedbackItem(number);
    return {
      block: item.getByTestId('admin-feedback-reply'),
      seen: item.getByTestId('admin-feedback-reply-seen'),
      input: item.getByTestId('admin-feedback-reply-input'),
      save: item.getByTestId('admin-feedback-reply-save'),
      edit: item.getByTestId('admin-feedback-reply-edit'),
      cancel: item.getByTestId('admin-feedback-reply-cancel'),
      none: item.getByTestId('admin-feedback-no-reply'),
    };
  }

  feedbackImages(number: number): Locator {
    return this.feedbackItem(number).getByTestId('admin-feedback-image');
  }

  /** A type chip of the inbox (`all|bug|feedback|comment|asked`), `data-state` active/idle. */
  filter(key: string): Locator {
    return byTestId(this.page, 'admin-inbox-filter', key);
  }

  /**
   * An own question (PLAN-12). Bug and asked ids are both numbers, so the row is also matched by
   * its kind; `body` (`admin-asked`, with `toggle`) exists only while the row is expanded.
   */
  asked(id: number) {
    const row = this.page.locator(
      `[data-testid="admin-inbox-item"][data-key="${id}"][data-value="asked"]`,
    );
    const body = byTestId(this.page, 'admin-asked', id);
    return { row, body, toggle: body.getByTestId('admin-asked-toggle') };
  }
}
