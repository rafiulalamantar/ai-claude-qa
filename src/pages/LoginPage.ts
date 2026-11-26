import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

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

  /** Fill credentials and submit. Assertions on the outcome belong in the spec. */
  async login(user: User): Promise<void> {
    await this.emailInput.fill(user.email);
    await this.passwordInput.fill(user.password);
    await this.loginButton.click();
  }
}
