// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Successful login with demo account', async ({ page, loginPage, dashboardPage }) => {
    // 1. Open /client/auth/login
    await loginPage.open();
    await expect(loginPage.heading).toBeVisible();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await expect(loginPage.registerLink).toBeVisible();
    await expect(loginPage.demoAccountHint).toBeVisible();

    // 2. Fill Email and Password with the demo credentials; click Login
    await loginPage.login(demoUser);
    await loginPage.waitForToast(messages.login.success);
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await expect(dashboardPage.header.homeButton).toBeVisible();
    await expect(dashboardPage.header.ordersButton).toBeVisible();
    await expect(dashboardPage.header.cartButton).toContainText(/Cart\s*0/);
    await expect(dashboardPage.header.signOutButton).toBeVisible();
  });
});
