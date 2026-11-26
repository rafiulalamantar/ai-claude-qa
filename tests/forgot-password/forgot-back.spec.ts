// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';

test.describe('Forgot Password', () => {
  test('Back to login link', async ({ forgotPasswordPage, loginPage, page }) => {
    await forgotPasswordPage.open();

    // 1. Click 'Back to login'
    await forgotPasswordPage.backToLoginLink.click();

    await expect(page).toHaveURL(/\/client\/auth\/login$/);
    await expect(loginPage.heading).toBeVisible();
  });
});
