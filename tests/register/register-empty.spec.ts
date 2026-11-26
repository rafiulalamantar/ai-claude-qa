// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';

test.describe('Register', () => {
  test('Empty form shows all required messages', async ({ page, registerPage }) => {
    // 1. Open register page and click Register with nothing entered
    await registerPage.open();
    await registerPage.submit();

    await expect(registerPage.fieldError(messages.register.firstNameRequired)).toBeVisible();
    await expect(registerPage.fieldError(messages.register.lastNameRequired)).toBeVisible();
    await expect(registerPage.fieldError(messages.register.invalidEmail)).toBeVisible();
    await expect(registerPage.fieldError(messages.register.invalidPhone)).toBeVisible();
    await expect(registerPage.fieldError(messages.register.checkboxRequired)).toBeVisible();

    // Observed: no inline messages for Password / Confirm Password (hint only), Occupation or Gender.
    // No locator exists for those messages, so they are not asserted here (potential bug, see report).
    await expect(registerPage.passwordHint).toBeVisible();

    // User stays on register page
    await expect(page).toHaveURL(/\/client\/auth\/register/);
    await expect(registerPage.heading).toBeVisible();
  });
});
