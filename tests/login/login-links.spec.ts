// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';

test.describe('Login', () => {
  test('Navigation links on login page', async ({ page, loginPage, forgotPasswordPage, registerPage }) => {
    // 1. Click 'Forgot password?'
    await loginPage.open();
    await loginPage.forgotPasswordLink.click();
    await expect(page).toHaveURL(/\/client\/auth\/password-new/);
    await expect(forgotPasswordPage.heading).toBeVisible();

    // 2. Go back, click 'Register here'
    await page.goBack();
    await expect(page).toHaveURL(/\/client\/auth\/login/);
    await loginPage.registerLink.click();
    await expect(page).toHaveURL(/\/client\/auth\/register/);
    await expect(registerPage.heading).toBeVisible();
  });
});
