// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';

test.describe('Login', () => {
  test('Boundary: very long email and password', async ({ page, loginPage }) => {
    // 1. Enter a 255-char valid-format email and a 1000-char password, click Login
    const email = `${'a'.repeat(249)}@x.com`;
    expect(email).toHaveLength(255);
    await loginPage.open();
    await loginPage.login({ email, password: 'P'.repeat(1000) });

    // Handled error (validation or incorrect credentials); page remains usable
    await loginPage.waitForToast(undefined, 15_000);
    await expect(page).toHaveURL(/\/client\/auth\/login/);
    await expect(loginPage.loginButton).toBeEnabled();
    await expect(loginPage.emailInput).toBeVisible();
  });
});
