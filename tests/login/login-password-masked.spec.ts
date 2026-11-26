// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';

test.describe('Login', () => {
  test('Password field is masked', async ({ loginPage }) => {
    // 1. Type into the password field
    await loginPage.open();
    await loginPage.passwordInput.fill('Secret@123');
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.passwordInput).toHaveValue('Secret@123');
  });
});
