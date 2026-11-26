import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { waitForAuthSlot } from '../support/authRateLimit';

export type User = {
  email: string;
  password: string;
};

/** ShopSphere login page. */
export class LoginPage extends BasePage {
  protected readonly path = '/client/auth/login';

  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly registerLink: Locator;
  readonly demoAccountHint: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Log in', level: 1 });
    this.emailInput = page.getByRole('textbox', { name: 'Email', exact: true });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot password?' });
    this.registerLink = page.getByRole('link', { name: 'Register here' });
    this.demoAccountHint = page.getByText('Demo account', { exact: true });
  }

  /** Click Login. Waits for a rate-limit slot first (see src/support/authRateLimit.ts). */
  async submit(): Promise<void> {
    await waitForAuthSlot();
    await this.loginButton.click();
  }

  /** Submit by pressing Enter in the password field. */
  async submitWithEnter(): Promise<void> {
    await waitForAuthSlot();
    await this.passwordInput.press('Enter');
  }

  /** Double-click Login; reserves two rate-limit slots, since it may send two requests. */
  async doubleClickSubmit(): Promise<void> {
    await waitForAuthSlot(2);
    await this.loginButton.dblclick();
  }

  /** Fill credentials and submit. Assertions on the outcome belong in the spec. */
  async login(user: User): Promise<void> {
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.submit();
  }
}
