// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Empty form shows required messages', async ({ page, loginPage }) => {
    // 1. Open login page and click Login with both fields empty
    await loginPage.open();
    await loginPage.loginButton.click();
    await expect(loginPage.fieldError(messages.login.emailRequired)).toBeVisible();
    await expect(loginPage.fieldError(messages.login.passwordRequired)).toBeVisible();
    await expect(page).toHaveURL(/\/client\/auth\/login/);
  });
});
