// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';

test.describe('Login', () => {
  test('Session persists on reload', async ({ page, loginPage, dashboardPage }) => {
    // 1. Log in and reload the dashboard
    await loginPage.open();
    await loginPage.login(demoUser);
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await page.reload();
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await expect(dashboardPage.header.signOutButton).toBeVisible();
  });
});
