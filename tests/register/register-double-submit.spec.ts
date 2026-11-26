// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { newRegistration } from '../../test-data/users';

test.describe('Register', () => {
  test('Repeated submission of register form', async ({ page, registerPage }) => {
    await registerPage.open();

    // 1. Fill valid unique data and double-click Register
    await registerPage.fillForm(newRegistration());
    await registerPage.registerButton.dblclick();

    // Only the success outcome is expected; no duplicate-user error toast after success.
    await registerPage.waitForToast(messages.register.success);
    await expect(registerPage.successHeading).toBeVisible();
    await expect(registerPage.waitForToast('already exists', 1000)).rejects.toThrow();
  });
});
