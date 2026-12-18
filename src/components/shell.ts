import { expect, type Locator, type Page } from '@playwright/test';
import type { Lang } from '../api/schemas';
import type { Device } from '../fixtures';
import { readGuest } from '../helpers/guest-storage';
import { byTestId, numberValue } from '../helpers/locators';

/** Main links are on every layout (the phone tab bar); the rest live in the "Ще" sheet on phones. */
const MAIN_LINKS = ['dash', 'quiz', 'recall', 'kb'] as const;
/** The rail (desktop and tablet) keeps these in its "Ще" popover (`rail-pop`). */
const RAIL_MORE: readonly string[] = ['bug', 'feedback'];
export type Theme = 'dark' | 'light';
export type NavTarget =
  | (typeof MAIN_LINKS)[number]
  | 'courses'
  | 'stats'
  | 'games'
  | 'leaderboard'
  | 'profile'
  | 'bug'
  | 'feedback';

/**
 * The app shell around every page: navigation, level/XP, language switch, account row.
 *
 * It hides the layout differences (docs/brief.md §10) so tests read the same on every project:
 * desktop/tablet have a rail, phones a bottom tab bar plus the More sheet. A test says
 * `shell.open('leaderboard')`, and the component knows to open the sheet first on a phone (or the
 * narrow rail's popover on a tablet).
 */
export class Shell {
  readonly sidebar: Locator;
  readonly tabbar: Locator;
  readonly breadcrumb: Locator;
  readonly moreButton: Locator;
  readonly moreSheet: Locator;
  /** «Допомога й відгук» of the rail: opens `rail-pop`. */
  readonly railMore: Locator;
  readonly accountGuest: Locator;
  readonly account: Locator;
  /** The display name in the account row of the rail. */
  readonly accountName: Locator;
  /** The top-bar streak pill: `data-value` = the streak as the client computes it (rest days count). */
  readonly streak: Locator;
  readonly topbar: Locator;
  /** The h1 of a rendered view: the prerendered page and the loading screen have none in here. */
  readonly viewTitle: Locator;
  /** Every h1 of the page, the hidden ones too. */
  readonly headings: Locator;
  /** `<meta name=viewport>`: its `content` says whether the page can be zoomed. */
  readonly viewport: Locator;
  /** «Вигляд» button; full-screen pages have neither it nor the rail. */
  readonly a11yFab: Locator;
  /** The «Вигляд» panel: a popover on desktop, a modal sheet on phones. */
  readonly a11yPanel: Locator;
  readonly a11yClose: Locator;
  readonly a11yReset: Locator;
  /** The theme group of the panel: `data-value` dark or light. */
  readonly themePicker: Locator;
  /** The popover behind `railMore`; its first and last controls for a guest on desktop. */
  readonly railPop: Locator;
  readonly railPopFirst: Locator;
  readonly railPopLast: Locator;
  /** «Вигляд» inside `railPop`. */
  readonly railA11y: Locator;
  /** The donate sheet opened by hand: `data-key=manual`. Never click `donateGo`: a link outside. */
  readonly donateRail: Locator;
  readonly donateSheet: Locator;
  readonly donateClose: Locator;
  readonly donateGo: Locator;
  /** «Пізніше» of the donate sheet. */
  readonly donateLater: Locator;
  /** The «Ще» sheet's donate row, phones only. */
  readonly moreDonate: Locator;
  /** The footer's direct link, no sheet in between. */
  readonly footerDonate: Locator;
  /** The sheet's backdrop, phones only. */
  readonly donateScrim: Locator;
  /** `xp-total`: an account's XP in the top bar; guests have none. */
  readonly xpTotal: Locator;
  /** The level chip of an account in the top bar; guests have none. */
  readonly level: Locator;
  /** Page links of the "Ще" sheet, in order; CSS, because each has a test id of its own. */
  readonly sheetLinks: Locator;
  /** Due cards on the Recall link (`data-value`); absent at 0. */
  readonly dueBadge: Locator;
  /** Phones: the same badge on the «Картки» tab of the tab bar. */
  readonly tabDueBadge: Locator;

  constructor(
    readonly page: Page,
    readonly device: Device,
  ) {
    this.sidebar = page.getByTestId('sidebar');
    this.tabbar = page.getByTestId('tabbar');
    this.breadcrumb = page.getByTestId('breadcrumb');
    this.moreButton = page.getByTestId('nav-more');
    this.moreSheet = page.getByTestId('more-sheet');
    this.railMore = page.getByTestId('nav-rail-more');
    this.accountGuest = page.getByTestId('account-guest');
    this.account = page.getByTestId('account');
    this.accountName = page.getByTestId('account-name');
    this.streak = page.getByTestId('streak');
    this.topbar = page.getByTestId('topbar');
    this.viewTitle = page.getByTestId('main').getByRole('heading', { level: 1 });
    this.headings = page.getByRole('heading', { level: 1 });
    this.viewport = page.locator('meta[name="viewport"]');
    this.a11yFab = page.getByTestId('a11y-fab');
    this.xpTotal = page.getByTestId('xp-total');
    this.level = page.getByTestId('level');
    this.sheetLinks = this.moreSheet.locator('a[data-testid^="nav-"]');
    this.dueBadge = page.getByTestId('nav-recall-due');
    this.tabDueBadge = this.tabbar.getByTestId('nav-recall-due');
    this.a11yPanel = page.getByTestId('a11y-panel');
    this.a11yClose = page.getByTestId('a11y-close');
    this.a11yReset = page.getByTestId('a11y-reset');
    this.themePicker = page.getByTestId('theme-picker');
    this.railPop = page.getByTestId('rail-pop');
    this.railPopFirst = this.railPop.getByTestId('nav-bughunt');
    this.railPopLast = this.railPop.getByTestId('nav-feedback');
    this.railA11y = this.railPop.getByTestId('nav-a11y');
    this.donateRail = page.getByTestId('donate-rail');
    this.donateSheet = page.getByTestId('donate-offer');
    this.donateClose = page.getByTestId('donate-offer-close');
    this.donateGo = page.getByTestId('donate-offer-go');
    this.donateLater = page.getByTestId('donate-offer-dismiss');
    this.moreDonate = page.getByTestId('more-donate');
    this.footerDonate = page.getByTestId('footer-donate');
    this.donateScrim = page.getByTestId('donate-offer-scrim');
  }

  get isPhone(): boolean {
    return this.device === 'phone';
  }

  /** `admin` and `projects` are no NavTargets: only admins have them, tests check their absence. */
  link(target: NavTarget | 'logout' | 'admin' | 'projects'): Locator {
    return this.page.getByTestId(`nav-${target}`);
  }

  /** Menu entries (and dots) of a page the app removed: none may come back. */
  retiredEntries(target: 'whats-new' | 'tutorial'): Locator {
    return this.page.getByTestId(
      target === 'tutorial' ? /^(nav|footer)-tutorial$/ : /^nav-(whats-new(-dot)?|more-dot)$/,
    );
  }

  /** XP and level toasts; each leaves after about 4 s. */
  toasts(state?: 'xp' | 'level'): Locator {
    const all = this.page.getByTestId('toast');
    return state ? all.and(this.page.locator(`[data-state="${state}"]`)) : all;
  }

  themeOption(theme: Theme): Locator {
    return byTestId(this.a11yPanel, 'a11y-option', `theme:${theme}`);
  }

  /** The theme on the page itself: dark is the default and has no attribute. */
  async expectTheme(theme: Theme): Promise<void> {
    const html = this.page.locator('html');
    if (theme === 'light') await expect(html).toHaveAttribute('data-theme', 'light');
    else await expect(html).not.toHaveAttribute('data-theme');
  }

  async open(target: NavTarget): Promise<void> {
    if (this.isPhone && !(MAIN_LINKS as readonly string[]).includes(target)) {
      await this.openMoreSheet();
    }
    if (!this.isPhone && RAIL_MORE.includes(target)) {
      await this.railMore.click();
      await expect(this.railPop).toBeVisible();
    }
    await this.link(target).click();
  }

  /** Active link: `aria-current="page"`. On phones only main links are on screen without the sheet. */
  async expectActive(target: NavTarget): Promise<void> {
    await expect(this.link(target)).toHaveAttribute('aria-current', 'page');
  }

  async openMoreSheet(): Promise<void> {
    await this.moreButton.click();
    await expect(this.moreSheet).toBeVisible();
  }

  /**
   * Total XP: `xp-total` (data-value is readable while its tooltip is hidden) for an account; guests
   * have no XP in the top bar, so theirs comes from the guest store. Read it inside `expect.poll`
   * right after a sign-in: until the account renders, the guest branch answers.
   */
  async totalXp(): Promise<number> {
    if ((await this.xpTotal.count()) > 0) return numberValue(this.xpTotal);
    return (await readGuest(this.page))?.stats?.totalXp ?? 0;
  }

  /** Switches the UI language with the UA/EN buttons (in the More sheet on phones). */
  async switchLanguage(lang: Lang): Promise<void> {
    if (this.isPhone) await this.openMoreSheet();
    await byTestId(this.page.getByTestId('lang-switch-topbar'), 'lang-option', lang).click();
    await this.expectLanguage(lang);
  }

  /** The app sets `<html lang>` on every language change. */
  async expectLanguage(lang: Lang): Promise<void> {
    await expect(this.page.locator('html')).toHaveAttribute('lang', lang);
  }

  /**
   * Layout rules per viewport (docs/brief.md §10). The branching lives here, not in the test:
   * a spec states "the layout matches the device" and runs unchanged on every project.
   */
  async expectLayout(): Promise<void> {
    switch (this.device) {
      case 'desktop':
        await expect(this.sidebar).toBeVisible();
        // First-level sections, the dashboard included, have no breadcrumb.
        await expect(this.breadcrumb).toHaveCount(0);
        await expect(this.tabbar).toHaveCount(0);
        break;
      case 'tablet': {
        // Narrow rail: numbers instead of labels, so its links are named by aria-label.
        await expect(this.sidebar).toHaveAttribute('data-mode', 'narrow');
        const box = await this.sidebar.boundingBox();
        expect(box?.width, 'narrow rail width').toBe(96);
        await expect(this.link('quiz')).toHaveAttribute('aria-label', /\S/);
        break;
      }
      case 'phone':
        await expect(this.sidebar).toHaveCount(0);
        await expect(this.tabbar).toBeVisible();
        await expect(this.moreButton).toBeVisible();
        break;
    }
  }

  /** Phone: the control is whole on the screen, above the tab bar, and high enough for a thumb. */
  async expectAboveTabbar(control: Locator): Promise<void> {
    await expect(this.tabbar).toBeVisible();
    await expect(control).toBeVisible();
    await expect(control).toBeInViewport({ ratio: 1 });
    await expect(async () => {
      const box = (await control.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual((await this.tabbar.boundingBox())!.y);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }).toPass({ timeout: 5_000 });
  }

  /** The text sizes the fields of the page use now; under 16 px iOS zooms into a focused field. */
  fieldSizes(): Promise<string[]> {
    return this.page
      .locator('input, textarea, select')
      .evaluateAll((fields) => [...new Set(fields.map((f) => getComputedStyle(f).fontSize))]);
  }

  /** The smallest side of these controls, in CSS pixels. */
  async smallestSide(controls: Locator): Promise<number> {
    return controls.evaluateAll((els) =>
      Math.min(
        ...els.flatMap((el) => {
          const { width, height } = el.getBoundingClientRect();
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

  async expectSignedIn(email: string): Promise<void> {
    if (this.isPhone) await this.openMoreSheet();
    await expect(this.account).toContainText(email);
    if (this.isPhone) await this.page.keyboard.press('Escape');
  }

  /**
   * Signs out and waits for the guest line: logout finishes asynchronously (brief §13). The line
   * is visually hidden (`sr-only`), so it is attached, never visible.
   */
  async logout(): Promise<void> {
    if (this.isPhone) await this.openMoreSheet();
    await this.link('logout').click();
    await expect(this.accountGuest).toBeAttached();
  }
}
