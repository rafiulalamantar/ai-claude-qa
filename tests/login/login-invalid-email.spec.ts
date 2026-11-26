// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';

test.describe('Login', () => {
  test('Invalid email format is rejected', async ({ page, loginPage }) => {
    await loginPage.open();

    // 1. Enter 'abc' as email and 'x' as password, click Login
    await loginPage.login({ email: 'abc', password: 'x' });
    await loginPage.waitForToast(messages.login.invalidEmail);
    await expect(page).toHaveURL(/\/client\/auth\/login/);

    // 2. Repeat with 'a@', '@b.com', 'a b@c.com'
    for (const email of ['a@', '@b.com', 'a b@c.com']) {
      await loginPage.waitForToastToDisappear(undefined, 15_000);
      await loginPage.login({ email, password: 'x' });
      await loginPage.waitForToast(messages.login.invalidEmail);
      await expect(page).toHaveURL(/\/client\/auth\/login/);
    }
  });
});
