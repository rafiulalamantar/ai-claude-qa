// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { newRegistration } from '../../test-data/users';

test.describe('Register', () => {
  test('Password and confirm password mismatch', async ({ page, registerPage }) => {
    await registerPage.open();

    // 1. Fill all fields validly with password 'Abcdef1!' and confirm 'Abcdef1?'; tick checkbox; submit
    await registerPage.register(newRegistration({ password: 'Abcdef1!', confirmPassword: 'Abcdef1?' }));

    // Observed API message; assumed to be shown as the toast.
    await registerPage.waitForToast(messages.register.passwordMismatch);
    await expect(page).toHaveURL(/\/client\/auth\/register/);
  });
});
