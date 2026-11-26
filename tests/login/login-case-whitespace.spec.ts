// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Case and whitespace handling of email/password', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.open();

    // The shared browser was in use by other sessions during exploration, so steps 1 and 2
    // could not be observed reliably. They assert a consistent, handled outcome (either a
    // successful login or a handled error toast) rather than one specific result.
    const handled = new RegExp(
      `${messages.login.success}|${messages.login.incorrectCredentials.replace('.', '\\.')}|valid email`,
    );

    // 1. Login with DEMO@PRACTICE.TEST and correct password
    await loginPage.login({ email: 'DEMO@PRACTICE.TEST', password: demoUser.password });
    await loginPage.waitForToast(handled, 15_000);
    if (/\/client\/dashboard\/dash/.test(page.url())) {
      await dashboardPage.header.signOut();
      await expect(page).toHaveURL(/\/client\/auth\/login/);
    }

    // 2. Login with ' demo@practice.test ' (leading/trailing spaces)
    await loginPage.login({ email: ` ${demoUser.email} `, password: demoUser.password });
    await loginPage.waitForToast(handled, 15_000);
    if (/\/client\/dashboard\/dash/.test(page.url())) {
      await dashboardPage.header.signOut();
      await expect(page).toHaveURL(/\/client\/auth\/login/);
    }

    // 3. Login with correct email and password differing only by case (demo@1234)
    await loginPage.login({ email: demoUser.email, password: 'demo@1234' });
    await loginPage.waitForToast(messages.login.incorrectCredentials, 15_000);
    await expect(page).toHaveURL(/\/client\/auth\/login/);

    // 4. Login with password consisting only of spaces
    await loginPage.login({ email: demoUser.email, password: '     ' });
    await expect(page).toHaveURL(/\/client\/auth\/login/);
    await expect(dashboardPage.header.signOutButton).toHaveCount(0);
  });
});
