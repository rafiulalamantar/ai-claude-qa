// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Sign out and back-button behaviour', async ({ page, loginPage, dashboardPage }) => {
    // 1. Log in, click Sign Out
    await loginPage.open();
    await loginPage.login(demoUser);
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await dashboardPage.header.signOut();
    await loginPage.waitForToast(messages.login.logout);
    await expect(page).toHaveURL(/\/client\/auth\/login/);

    // 2. Press browser Back
    await page.goBack();
    await expect(page).toHaveURL(/\/client\/auth\/login/);
    await expect(dashboardPage.header.signOutButton).toHaveCount(0);

    // 3. Navigate directly to /client/dashboard/dash while logged out
    await dashboardPage.open();
    await expect(page).toHaveURL(/\/client\/auth\/login/);
  });
});
