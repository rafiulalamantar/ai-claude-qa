// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';

test.describe('Register', () => {
  test('Invalid email formats', async ({ registerPage }) => {
    await registerPage.open();

    // 1. Enter invalid emails in Email and submit
    for (const email of ['bad', 'a@', 'a@b', '@b.com', 'a b@c.com']) {
      await registerPage.emailInput.fill(email);
      await registerPage.submit();
      await expect(registerPage.fieldError(messages.register.invalidEmail), `email "${email}"`).toBeVisible();
    }

    // A valid email clears the message
    await registerPage.emailInput.fill('a@b.co');
    await registerPage.submit();
    await expect(registerPage.fieldError(messages.register.invalidEmail)).toBeHidden();
  });
});
