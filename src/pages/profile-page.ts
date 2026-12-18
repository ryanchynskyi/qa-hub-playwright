import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

export type SignInMethod = 'password' | 'google';

/** `/profile`: stats card, account settings (password, sign-in methods) and account deletion. */
export class ProfilePage {
  readonly card: Locator;
  readonly register: Locator;
  readonly name: Locator;
  readonly stats: Locator;
  readonly xp: Locator;
  readonly streak: Locator;
  readonly streakBest: Locator;
  readonly guestNote: Locator;
  /** The settings card; signed in only, filled once GET /me/account answered. */
  readonly settings: Locator;
  /** «Акаунт створено …»: visually hidden, so it is attached, never visible. */
  readonly created: Locator;
  /** The dialog for the name and the time zone, and its button on the settings row. */
  readonly nameOpen: Locator;
  readonly nameDialog: Locator;
  readonly nameInput: Locator;
  readonly nameSave: Locator;
  readonly nameCancel: Locator;
  /** `data-state` = `ok` on the row after a save, `error` inside the dialog. */
  readonly nameMessage: Locator;
  /** The time zone select; disabled for a day after a change. */
  readonly zone: Locator;
  /** «Use this device's zone»: there while the chosen zone is not the browser's. */
  readonly zoneDevice: Locator;
  readonly zoneLocked: Locator;
  readonly leaderboardNote: Locator;
  /** Only for accounts hidden from the board before 2026-10-20. */
  readonly leaderboardToggle: Locator;
  readonly passwordOpen: Locator;
  readonly deleteOpen: Locator;
  readonly currentPassword: Locator;
  readonly newPassword: Locator;
  readonly savePassword: Locator;
  readonly passwordMessage: Locator;
  readonly deleteConfirm: Locator;
  readonly deleteButton: Locator;
  /** «Мій фокус»: `data-value` = the number of chosen topics; only while a focus is set. */
  readonly focusTopics: Locator;
  /** The switch «Мій фокус / Усі теми»: `data-value` = focus or all. */
  readonly focusScope: Locator;
  readonly focusEdit: Locator;
  readonly feedback: Locator;
  readonly feedbackItems: Locator;
  readonly feedbackEmpty: Locator;
  readonly level: Locator;
  /** The rank name; visually hidden, like `levelXp`. */
  readonly levelTitle: Locator;
  readonly levelXp: Locator;
  /** XP left to the next level. */
  readonly levelHint: Locator;
  /** Percent of the level. */
  readonly levelProgress: Locator;
  /** The next rank; `data-value` is empty at the top one. */
  readonly goal: Locator;
  readonly statsLink: Locator;
  /** XP by day: `data-value` = XP of the period, `data-days`, `data-active` = days with XP. */
  readonly chart: Locator;
  readonly chartBars: Locator;
  readonly chartTip: Locator;
  readonly chartTableToggle: Locator;
  /** Days with XP, as in the bars; in the DOM while the table is closed, so assert visibility. */
  readonly chartRows: Locator;

  constructor(readonly page: Page) {
    this.card = page.getByTestId('profile');
    this.register = page.getByTestId('profile-register');
    this.name = page.getByTestId('profile-name');
    this.stats = page.getByTestId('profile-stats');
    this.xp = page.getByTestId('profile-xp');
    this.streak = page.getByTestId('profile-streak');
    this.streakBest = page.getByTestId('profile-streak-best');
    this.guestNote = page.getByTestId('profile-guest-note');
    this.settings = page.getByTestId('profile-settings');
    this.created = page.getByTestId('profile-created');
    this.nameOpen = page.getByTestId('profile-name-open');
    this.nameDialog = page.getByTestId('profile-name-dialog');
    this.nameInput = page.getByTestId('profile-name-input');
    this.nameSave = page.getByTestId('profile-name-save');
    this.nameCancel = page.getByTestId('profile-name-cancel');
    this.nameMessage = page.getByTestId('profile-name-message');
    this.zone = page.getByTestId('profile-zone');
    this.zoneDevice = page.getByTestId('profile-zone-device');
    this.zoneLocked = page.getByTestId('profile-zone-locked');
    this.leaderboardNote = page.getByTestId('profile-leaderboard-note');
    this.leaderboardToggle = page.getByTestId('profile-leaderboard-toggle');
    this.passwordOpen = page.getByTestId('profile-password-open');
    this.deleteOpen = page.getByTestId('profile-delete-open');
    this.currentPassword = page.getByTestId('profile-password-current');
    this.newPassword = page.getByTestId('profile-password-new');
    this.savePassword = page.getByTestId('profile-password-save');
    this.passwordMessage = page.getByTestId('profile-password-message');
    this.deleteConfirm = page.getByTestId('profile-delete-confirm');
    this.deleteButton = page.getByTestId('profile-delete');
    this.focusTopics = page.getByTestId('profile-focus-topics');
    this.focusScope = page.getByTestId('profile-focus-scope');
    this.focusEdit = page.getByTestId('profile-focus-edit');
    this.feedback = page.getByTestId('profile-feedback');
    this.feedbackItems = page.getByTestId('profile-feedback-item');
    this.feedbackEmpty = page.getByTestId('profile-feedback-empty');
    this.level = page.getByTestId('profile-level');
    this.levelTitle = page.getByTestId('profile-level-title');
    this.levelXp = page.getByTestId('profile-level-xp');
    this.levelHint = page.getByTestId('profile-level-hint');
    this.levelProgress = page.getByTestId('profile-level-progress');
    this.goal = page.getByTestId('profile-goal');
    this.statsLink = page.getByTestId('profile-stats-link');
    this.chart = page.getByTestId('xp-chart');
    this.chartBars = page.getByTestId('xp-chart-bar');
    this.chartTip = page.getByTestId('xp-chart-tip');
    this.chartTableToggle = page.getByTestId('xp-chart-table-toggle');
    this.chartRows = page.getByTestId('xp-chart-row');
  }

  /** "Мої відгуки": `data-key` = number, `data-value` = rating, `data-state` = `replied|waiting`. */
  feedbackItem(number: number): Locator {
    return byTestId(this.page, 'profile-feedback-item', number);
  }

  /** The reply block; it also holds a label and a date, so assert the text with toContainText. */
  feedbackReply(number: number): Locator {
    return this.feedbackItem(number).getByTestId('profile-feedback-reply');
  }

  feedbackWaiting(number: number): Locator {
    return this.feedbackItem(number).getByTestId('profile-feedback-waiting');
  }

  /** The column of a day in the XP chart: the pointer target of its tooltip. */
  chartDay(date: string): Locator {
    return byTestId(this.page, 'xp-chart-day', date);
  }

  /** `data-state` on the method row is `on|off`. */
  method(key: SignInMethod): Locator {
    return byTestId(this.page, 'profile-method', key);
  }

  async goto(): Promise<void> {
    await this.page.goto('profile');
    await expect(this.card).toBeVisible();
  }

  /** Opens the profile and turns the focus on or off («Усі теми») for this device. */
  async chooseScope(scope: 'focus' | 'all'): Promise<void> {
    await this.goto();
    await byTestId(this.page, 'profile-focus-scope-option', scope).click();
    await expect(this.focusScope).toHaveAttribute('data-value', scope);
  }

  /** The form for the name and the time zone exists only while its dialog is open. */
  async openNameDialog(): Promise<void> {
    await this.nameOpen.click();
    await expect(this.nameDialog).toBeVisible();
  }

  /** The password form lives in a dialog that exists only while open (test-ids.md, Profile). */
  async openPasswordDialog(): Promise<void> {
    await this.passwordOpen.click();
    await expect(this.page.getByTestId('profile-password-dialog')).toBeVisible();
  }

  async openDeleteDialog(): Promise<void> {
    await this.deleteOpen.click();
    await expect(this.page.getByTestId('profile-delete-dialog')).toBeVisible();
  }

  /** «Мої відгуки» is collapsed until the row is clicked. */
  async openFeedback(): Promise<void> {
    const toggle = this.page.getByTestId('profile-feedback-toggle');
    if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
    await expect(this.feedback).toBeVisible();
  }

  async changePassword(next: string, current: string): Promise<void> {
    await this.openPasswordDialog();
    await this.currentPassword.fill(current);
    await this.newPassword.fill(next);
    await this.savePassword.click();
  }

  async deleteAccount(email: string): Promise<void> {
    await this.openDeleteDialog();
    await this.deleteConfirm.fill(email);
    await this.deleteButton.click();
  }
}
