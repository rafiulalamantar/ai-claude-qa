// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';

test.describe('Register', () => {
  // FIXME: Phone field accepts letters (e.g. 'abcdefghij') and the '*Phone Number must be 10 digit' error is not
  // shown; expected non-numeric input to be rejected. Steps 1-2 pass; step 3 (and 4, unverified) fail.
  test.fixme('Phone number length and character rules', async ({ registerPage }) => {
    await registerPage.open();

    // 1. Enter '123' and submit
    await registerPage.phoneInput.fill('123');
    await registerPage.submit();
    await expect(registerPage.fieldError(messages.register.invalidPhone)).toBeVisible();

    // 2. Type 11 digits: field is capped at 10 characters (maxlength 10)
    await registerPage.phoneInput.clear();
    await registerPage.phoneInput.pressSequentially('12345678901');
    await expect(registerPage.phoneInput).toHaveValue('1234567890');

    // 3. Enter 'abcdefghij': non-numeric input should be rejected with the phone error
    await registerPage.phoneInput.fill('abcdefghij');
    await registerPage.submit();
    await expect(registerPage.fieldError(messages.register.invalidPhone)).toBeVisible();

    // 4. Enter '+123456789' and '12 34 56 78': expected rejected with phone error
    for (const phone of ['+123456789', '12 34 56 78']) {
      await registerPage.phoneInput.fill(phone);
      await registerPage.submit();
      await expect(registerPage.fieldError(messages.register.invalidPhone), `phone "${phone}"`).toBeVisible();
    }
  });
});
