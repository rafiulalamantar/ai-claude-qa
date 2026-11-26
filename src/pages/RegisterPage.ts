import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { waitForAuthSlot } from '../support/authRateLimit';

export type Occupation = 'Doctor' | 'Student' | 'Engineer' | 'Scientist';
export type Gender = 'Male' | 'Female';

export type RegistrationData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  occupation?: Occupation;
  gender?: Gender;
  password: string;
  confirmPassword: string;
  isAdult: boolean;
};

/** ShopSphere registration page. */
export class RegisterPage extends BasePage {
  protected readonly path = '/client/auth/register';

  readonly heading: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly occupationSelect: Locator;
  readonly maleRadio: Locator;
  readonly femaleRadio: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly passwordHint: Locator;
  readonly adultCheckbox: Locator;
  readonly registerButton: Locator;
  readonly loginLink: Locator;
  /** Shown in place of the form after a successful registration (no redirect). */
  readonly successHeading: Locator;
  readonly successLoginLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Register', level: 1 });
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.emailInput = page.getByRole('textbox', { name: 'Email', exact: true });
    this.phoneInput = page.getByRole('textbox', { name: 'Phone Number' });
    this.occupationSelect = page.getByRole('combobox', { name: 'Occupation' });
    this.maleRadio = page.getByRole('radio', { name: 'Male', exact: true });
    this.femaleRadio = page.getByRole('radio', { name: 'Female', exact: true });
    this.passwordInput = page.getByRole('textbox', { name: 'Password', exact: true });
    this.confirmPasswordInput = page.getByRole('textbox', { name: 'Confirm Password' });
    this.passwordHint = page.getByText('8+ chars with upper, lower, number and symbol.');
    this.adultCheckbox = page.getByRole('checkbox', { name: 'I am 18 year or Older' });
    this.registerButton = page.getByRole('button', { name: 'Register', exact: true });
    this.loginLink = page.getByRole('link', { name: 'Login here' });
    this.successHeading = page.getByRole('heading', { name: 'Account Created Successfully' });
    this.successLoginLink = page.getByRole('link', { name: 'Login', exact: true });
  }

  /** Fill every field from `data` without submitting. Optional fields are skipped when absent. */
  async fillForm(data: RegistrationData): Promise<void> {
    await this.firstNameInput.fill(data.firstName);
    await this.lastNameInput.fill(data.lastName);
    await this.emailInput.fill(data.email);
    await this.phoneInput.fill(data.phone);
    if (data.occupation) await this.occupationSelect.selectOption(data.occupation);
    if (data.gender) await (data.gender === 'Male' ? this.maleRadio : this.femaleRadio).check();
    await this.passwordInput.fill(data.password);
    await this.confirmPasswordInput.fill(data.confirmPassword);
    await this.adultCheckbox.setChecked(data.isAdult);
  }

  /** Click Register. Waits for a rate-limit slot first (see src/support/authRateLimit.ts). */
  async submit(): Promise<void> {
    await waitForAuthSlot();
    await this.registerButton.click();
  }

  /** Double-click Register; reserves two rate-limit slots, since it may send two requests. */
  async doubleClickSubmit(): Promise<void> {
    await waitForAuthSlot(2);
    await this.registerButton.dblclick();
  }

  /** Fill the form and submit. Assertions on the outcome belong in the spec. */
  async register(data: RegistrationData): Promise<void> {
    await this.fillForm(data);
    await this.submit();
  }
}
