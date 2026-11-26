// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { demoUser, validPassword } from '../../test-data/users';

test.describe('Forgot Password', () => {
  test('Wrong phone for a real account must not reset password', async ({
    forgotPasswordPage,
    loginPage,
    dashboardPage,
    page,
  }) => {
    await forgotPasswordPage.open();

    // 1. Use demo@practice.test with an incorrect phone; submit.
    // The demo account's real phone is never used (shared account).
    await forgotPasswordPage.resetPassword({
      email: demoUser.email,
      phone: '1234567890',
      password: validPassword,
      confirmPassword: validPassword,
    });

    // Observed error toast for a wrong phone is the same as for no match.
    await expect(await forgotPasswordPage.waitForToast(messages.forgotPassword.noMatch)).toBeVisible();

    // Demo password unchanged: logging in with the demo password still works.
    await loginPage.open();
    await loginPage.login(demoUser);
    await expect(await loginPage.waitForToast(messages.login.success)).toBeVisible();
    await expect(page).toHaveURL(/\/client\/dashboard/);
    await expect(dashboardPage.searchInput).toBeVisible();
  });
});
