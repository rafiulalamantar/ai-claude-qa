// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';

test.describe('Login', () => {
  // FIXME: Per the plan, /client/auth/register is displayed (no redirect) while logged in, unlike
  // /client/auth/login which redirects to the dashboard. Expected (consistent) behaviour asserted
  // below is a redirect to /client/dashboard/dash; the app currently shows the register page.
  test.fixme('Authenticated user visiting login page', async ({ page, loginPage, dashboardPage }) => {
    // 1. Log in, then navigate to /client/auth/login
    await loginPage.open();
    await loginPage.login(demoUser);
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await loginPage.open();
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await expect(dashboardPage.header.signOutButton).toBeVisible();

    // 2. Navigate to /client/auth/register while logged in
    await loginPage.goto('/client/auth/register');
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
  });
});
