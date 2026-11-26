// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Repeated and double-click submission', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.open();

    // 1. Submit wrong credentials three times in a row
    // No lockout observed/assumed: every attempt is expected to show the error toast again.
    for (let attempt = 0; attempt < 3; attempt++) {
      await loginPage.login({ email: demoUser.email, password: 'Wrong@1234' });
      await loginPage.waitForToast(messages.login.incorrectCredentials, 15_000);
      await expect(page).toHaveURL(/\/client\/auth\/login/);
      await loginPage.waitForToastToDisappear(undefined, 15_000);
    }

    // 2. Fill valid credentials and double-click Login
    await loginPage.emailInput.fill(demoUser.email);
    await loginPage.passwordInput.fill(demoUser.password);
    await loginPage.loginButton.dblclick();
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await expect(dashboardPage.header.signOutButton).toBeVisible();
    await dashboardPage.waitForToastToDisappear(messages.login.incorrectCredentials);
  });
});
