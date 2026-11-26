// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Unknown email', async ({ page, loginPage }) => {
    // 1. Enter nobody@example.com with any password, click Login
    await loginPage.open();
    await loginPage.login({ email: 'nobody@example.com', password: 'Whatever@123' });
    await loginPage.waitForToast(messages.login.incorrectCredentials);
    await expect(page).toHaveURL(/\/client\/auth\/login/);
  });
});
