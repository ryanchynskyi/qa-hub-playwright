import { expect, type Locator, type Page } from '@playwright/test';
import { byTestId } from '../helpers/locators';

export type SignInMethod = 'password' | 'google';

/** `/profile`: stats card, account settings (password, sign-in methods) and account deletion. */
export class ProfilePage {
  readonly card: Locator;
  readonly register: Locator;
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
  /** Opens the dialog with the name and the time zone (`zone`, a select). */
  readonly nameOpen: Locator;
  readonly zone: Locator;
  readonly feedback: Locator;
  readonly feedbackItems: Locator;
  readonly feedbackEmpty: Locator;

  constructor(readonly page: Page) {
    this.card = page.getByTestId('profile');
    this.register = page.getByTestId('profile-register');
    this.currentPassword = page.getByTestId('profile-password-current');
    this.newPassword = page.getByTestId('profile-password-new');
    this.savePassword = page.getByTestId('profile-password-save');
    this.passwordMessage = page.getByTestId('profile-password-message');
    this.deleteConfirm = page.getByTestId('profile-delete-confirm');
    this.deleteButton = page.getByTestId('profile-delete');
    this.focusTopics = page.getByTestId('profile-focus-topics');
    this.focusScope = page.getByTestId('profile-focus-scope');
    this.focusEdit = page.getByTestId('profile-focus-edit');
    this.nameOpen = page.getByTestId('profile-name-open');
    this.zone = page.getByTestId('profile-zone');
    this.feedback = page.getByTestId('profile-feedback');
    this.feedbackItems = page.getByTestId('profile-feedback-item');
    this.feedbackEmpty = page.getByTestId('profile-feedback-empty');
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

  /** The password form lives in a dialog that exists only while open (test-ids.md, Profile). */
  async openPasswordDialog(): Promise<void> {
    await this.page.getByTestId('profile-password-open').click();
    await expect(this.page.getByTestId('profile-password-dialog')).toBeVisible();
  }

  async openDeleteDialog(): Promise<void> {
    await this.page.getByTestId('profile-delete-open').click();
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
