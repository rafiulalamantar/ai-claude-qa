// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { newRegistration, validPassword } from '../../test-data/users';

test.describe('Register', () => {
  // FIXME: Observed that the register form shows no inline error for weak passwords (only the hint text).
  // The API itself rejects them (422 "The user password field must ..."); whether the UI surfaces that as a toast
  // is unverified. Expected: registration refused with a clear message for every weak password below.
  test.fixme('Password policy', async ({ page, registerPage }) => {
    await registerPage.open();

    // 1. Fill all other fields validly; try weak passwords
    const weak = ['abc', 'abcdefgh', 'ABCDEFGH', 'Abcdefgh', 'Abcdefg1', 'Ab1!'];
    for (const password of weak) {
      await registerPage.register(newRegistration({ password, confirmPassword: password }));
      // API message starts with "The user password field must ..." (observed)
      await registerPage.waitForToast(messages.register.weakPassword);
      await expect(page, `password "${password}"`).toHaveURL(/\/client\/auth\/register/);
      await registerPage.waitForToastToDisappear();
    }

    // 2. Exactly 8 chars 'Abcdef1!' is accepted (boundary)
    await registerPage.register(newRegistration({ password: validPassword, confirmPassword: validPassword }));
    await registerPage.waitForToast(messages.register.success);
    await expect(registerPage.successHeading).toBeVisible();
  });
});
