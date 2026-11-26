// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { validPassword } from '../../test-data/users';

test.describe('Forgot Password', () => {
  test('New password policy and invalid formats', async ({ forgotPasswordPage }) => {
    await forgotPasswordPage.open();

    // 1. Submit invalid email format, short phone '123', and weak password 'abc'
    // Invalid email format (observed: server-side message, same as the login page).
    await forgotPasswordPage.resetPassword({
      email: 'not-an-email',
      phone: '1234567890',
      password: validPassword,
      confirmPassword: validPassword,
    });
    await expect(await forgotPasswordPage.waitForToast(messages.login.invalidEmail)).toBeVisible();

    // Short phone (observed toast text).
    await forgotPasswordPage.resetPassword({
      email: 'nobody@example.com',
      phone: '123',
      password: validPassword,
      confirmPassword: validPassword,
    });
    await expect(await forgotPasswordPage.waitForToast(messages.forgotPassword.invalidPhone)).toBeVisible();

    // Weak password: the policy IS enforced on this page (observed toast text).
    await forgotPasswordPage.resetPassword({
      email: 'nobody@example.com',
      phone: '1234567890',
      password: 'abc',
      confirmPassword: 'abc',
    });
    await expect(
      await forgotPasswordPage.waitForToast(messages.forgotPassword.shortPassword),
    ).toBeVisible();
  });
});
