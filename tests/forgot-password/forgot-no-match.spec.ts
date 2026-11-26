// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { validPassword } from '../../test-data/users';

test.describe('Forgot Password', () => {
  test('No account matches email and phone', async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.open();

    // 1. Enter nobody@example.com, phone 1234567890, matching valid passwords; submit
    await forgotPasswordPage.resetPassword({
      email: 'nobody@example.com',
      phone: '1234567890',
      password: validPassword,
      confirmPassword: validPassword,
    });

    // Toasts can stack, so match by the specific text.
    await expect(await forgotPasswordPage.waitForToast(messages.forgotPassword.noMatch)).toBeVisible();
  });
});
