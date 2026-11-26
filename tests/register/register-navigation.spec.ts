// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';

test.describe('Register', () => {
  test('Register page navigation', async ({ page, registerPage }) => {
    await registerPage.open();

    // 1. Click 'Login here'
    await registerPage.loginLink.click();
    await expect(page).toHaveURL(/\/client\/auth\/login/);

    // 2. Press Back
    await page.goBack();
    await expect(page).toHaveURL(/\/client\/auth\/register/);
    await expect(registerPage.heading).toBeVisible();
    // Form is empty after returning (nothing had been entered)
    await expect(registerPage.firstNameInput).toHaveValue('');
    await expect(registerPage.emailInput).toHaveValue('');
  });
});
