// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Only email filled shows password required', async ({ loginPage }) => {
    // 1. Fill valid email only, click Login
    await loginPage.open();
    await loginPage.emailInput.fill(demoUser.email);
    await loginPage.loginButton.click();
    await expect(loginPage.fieldError(messages.login.passwordRequired)).toBeVisible();
    await expect(loginPage.fieldError(messages.login.emailRequired)).toBeHidden();
  });
});
