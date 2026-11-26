// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';

test.describe('Forgot Password', () => {
  test('Password mismatch', async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.open();

    // 1. Fill valid email/phone, password 'Abcdef1!' and confirm 'Different1!'; submit
    await forgotPasswordPage.resetPassword({
      email: 'nobody@example.com',
      phone: '1234567890',
      password: 'Abcdef1!',
      confirmPassword: 'Different1!',
    });

    await expect(await forgotPasswordPage.waitForToast(messages.forgotPassword.passwordMismatch)).toBeVisible();
  });
});
