// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';

test.describe('Login', () => {
  test('Submit with Enter key', async ({ page, loginPage, dashboardPage }) => {
    // 1. Fill valid credentials and press Enter in the password field
    await loginPage.open();
    await loginPage.emailInput.fill(demoUser.email);
    await loginPage.passwordInput.fill(demoUser.password);
    await loginPage.passwordInput.press('Enter');
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await expect(dashboardPage.header.signOutButton).toBeVisible();
  });
});
