// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Only password filled shows email required', async ({ loginPage }) => {
    // 1. Fill password only, click Login
    await loginPage.open();
    await loginPage.passwordInput.fill(demoUser.password);
    await loginPage.loginButton.click();
    await expect(loginPage.fieldError(messages.login.emailRequired)).toBeVisible();
    await expect(loginPage.fieldError(messages.login.passwordRequired)).toBeHidden();
  });
});
