// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';

test.describe('Forgot Password', () => {
  test('Page layout', async ({ loginPage, forgotPasswordPage, page }) => {
    // 1. Open /client/auth/password-new from the login link
    await loginPage.open();
    await loginPage.forgotPasswordLink.click();
    await expect(page).toHaveURL(/\/client\/auth\/password-new$/);

    await expect(forgotPasswordPage.heading).toBeVisible();
    await expect(forgotPasswordPage.emailInput).toBeVisible();
    await expect(forgotPasswordPage.phoneInput).toBeVisible();
    await expect(forgotPasswordPage.passwordInput).toBeVisible();
    await expect(forgotPasswordPage.confirmPasswordInput).toBeVisible();
    await expect(forgotPasswordPage.saveButton).toBeVisible();
    await expect(forgotPasswordPage.backToLoginLink).toBeVisible();
  });
});
