import { expect, type Locator, type Page } from '@playwright/test';
import type { Credentials } from '../api/client';

export type AuthMode = 'login' | 'register';

/** Sign-in and sign-up, `/login` and `/register` (one component, `auth[data-key=mode]`). */
export class AuthPage {
  readonly name: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly remember: Locator;
  readonly submit: Locator;
  readonly error: Locator;
  /** Shown only when the API reports Google configured. */
  readonly google: Locator;
  /** «або» between the Google button and the form; there only together with the button. */
  readonly or: Locator;
  /** A return from Google with an error (`google_*` in `data-key`): closable, never the red block. */
  readonly notice: Locator;
  readonly noticeClose: Locator;
  /** The link to the other form; the provider list is already there when it is used. */
  readonly switch: Locator;

  constructor(readonly page: Page) {
    this.name = page.getByTestId('auth-name');
    this.email = page.getByTestId('auth-email');
    this.password = page.getByTestId('auth-password');
    this.remember = page.getByTestId('auth-remember');
    this.submit = page.getByTestId('auth-submit');
    this.error = page.getByTestId('auth-error');
    this.google = page.getByTestId('google-signin');
    this.or = page.getByTestId('auth-or');
    this.notice = page.getByTestId('auth-notice');
    this.noticeClose = page.getByTestId('auth-notice-close');
    this.switch = page.getByTestId('auth-switch');
  }

  /** `next`: where the app goes after signing in (`?next=`). */
  async goto(mode: AuthMode, next?: string): Promise<void> {
    await this.page.goto(next === undefined ? mode : `${mode}?next=${encodeURIComponent(next)}`);
    await expect(this.page.locator(`[data-testid="auth"][data-key="${mode}"]`)).toBeVisible();
  }

  async login({ email, password }: Credentials): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
  }

  async register({ email, password }: Credentials, displayName?: string): Promise<void> {
    if (displayName !== undefined) await this.name.fill(displayName);
    await this.login({ email, password });
  }

  /**
   * `google_*` returns show the closable `auth-notice` (key = code); API errors go in the
   * `auth-error` box (key = code) and mark the field at fault with `aria-invalid`.
   */
  async expectError(code: string): Promise<void> {
    if (code.startsWith('google_')) {
      await expect(this.page.getByTestId('auth-notice')).toHaveAttribute('data-key', code);
      await expect(this.error).toBeVisible();
      return;
    }
    await expect(this.error).toHaveAttribute('data-key', code);
    const field = code === 'email_taken' ? this.email : this.password;
    await expect(field).toHaveAttribute('aria-invalid', 'true');
  }
}
