// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Wrong password for existing user', async ({ page, loginPage, dashboardPage }) => {
    // 1. Enter demo@practice.test with password 'Wrong@1234', click Login
    await loginPage.open();
    await loginPage.login({ email: demoUser.email, password: 'Wrong@1234' });
    await loginPage.waitForToast(messages.login.incorrectCredentials);
    await expect(page).toHaveURL(/\/client\/auth\/login/);

    // No session created: dashboard redirects to login
    await dashboardPage.open();
    await expect(page).toHaveURL(/\/client\/auth\/login/);
  });
});
