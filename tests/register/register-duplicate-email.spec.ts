// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { demoUser, newRegistration } from '../../test-data/users';

test.describe('Register', () => {
  test('Duplicate email registration', async ({ page, registerPage }) => {
    await registerPage.open();

    // 1. Register using demo@practice.test with otherwise valid data
    await registerPage.register(newRegistration({ email: demoUser.email }));

    // Observed API message (HTTP 400): 'User already exists with this Email Id!'
    await registerPage.waitForToast(messages.register.duplicateEmail);
    await expect(page).toHaveURL(/\/client\/auth\/register/);
  });
});
