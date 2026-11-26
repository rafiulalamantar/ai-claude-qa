import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { waitForAuthSlot } from '../support/authRateLimit';

export type PasswordResetData = {
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

/** ShopSphere forgot/reset password page. */
export class ForgotPasswordPage extends BasePage {
  protected readonly path = '/client/auth/password-new';

  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveButton: Locator;
  readonly backToLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Forgot Password', level: 1 });
    this.emailInput = page.getByRole('textbox', { name: 'Email', exact: true });
    this.phoneInput = page.getByRole('textbox', { name: 'Registered Phone Number' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.confirmPasswordInput = page.getByRole('textbox', { name: 'Confirm Password' });
    this.saveButton = page.getByRole('button', { name: 'Save New Password' });
    this.backToLoginLink = page.getByRole('link', { name: 'Back to login' });
  }

  /** Click Save New Password. Waits for a rate-limit slot first (see src/support/authRateLimit.ts). */
  async submit(): Promise<void> {
    await waitForAuthSlot();
    await this.saveButton.click();
  }

  /** Fill the form and submit. Assertions on the outcome belong in the spec. */
  async resetPassword(data: PasswordResetData): Promise<void> {
    await this.emailInput.fill(data.email);
    await this.phoneInput.fill(data.phone);
    await this.passwordInput.fill(data.password);
    await this.confirmPasswordInput.fill(data.confirmPassword);
    await this.submit();
  }
}
