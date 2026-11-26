// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { newRegistration, validPassword } from '../../test-data/users';

test.describe('Forgot Password', () => {
  test('Successful reset on a self-registered account', async ({
    registerPage,
    forgotPasswordPage,
    loginPage,
    dashboardPage,
    page,
  }) => {
    const user = newRegistration();
    const newPassword = 'Newpass1!';

    // 1. Register a unique user, then reset its password using its email and phone
    await registerPage.open();
    await registerPage.register(user);
    await expect(await registerPage.waitForToast(messages.register.success)).toBeVisible();

    await forgotPasswordPage.open();
    await forgotPasswordPage.resetPassword({
      email: user.email,
      phone: user.phone,
      password: newPassword,
      confirmPassword: newPassword,
    });

    // Observed success toast: 'Password Changed Successfully', then redirect to login.
    await expect(await forgotPasswordPage.waitForToast(messages.forgotPassword.success)).toBeVisible();
    await expect(page).toHaveURL(/\/client\/auth\/login$/);

    // 2. Log in with the old password, then the new one
    await loginPage.login({ email: user.email, password: validPassword });
    await expect(await loginPage.waitForToast(messages.login.incorrectCredentials)).toBeVisible();
    await expect(page).toHaveURL(/\/client\/auth\/login$/);

    await loginPage.login({ email: user.email, password: newPassword });
    await expect(await loginPage.waitForToast(messages.login.success)).toBeVisible();
    await expect(page).toHaveURL(/\/client\/dashboard/);
    await expect(dashboardPage.searchInput).toBeVisible();
  });
});
