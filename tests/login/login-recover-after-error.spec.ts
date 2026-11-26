// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Error then corrected credentials succeed', async ({ page, loginPage, dashboardPage }) => {
    // 1. Submit wrong password, then correct the password and submit again
    await loginPage.open();
    await loginPage.login({ email: demoUser.email, password: 'Wrong@1234' });
    await loginPage.waitForToast(messages.login.incorrectCredentials);

    await loginPage.passwordInput.fill(demoUser.password);
    await loginPage.loginButton.click();
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await expect(dashboardPage.header.signOutButton).toBeVisible();
  });
});
