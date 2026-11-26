// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { newRegistration } from '../../test-data/users';

test.describe('Register', () => {
  test('18+ checkbox is mandatory', async ({ page, registerPage }) => {
    await registerPage.open();

    // 1. Fill every field validly but leave checkbox unticked; submit
    await registerPage.register(newRegistration({ isAdult: false }));
    await expect(registerPage.fieldError(messages.register.checkboxRequired)).toBeVisible();
    await expect(page).toHaveURL(/\/client\/auth\/register/);

    // 2. Tick the checkbox and submit
    await registerPage.adultCheckbox.check();
    await registerPage.submit();
    await expect(registerPage.fieldError(messages.register.checkboxRequired)).toBeHidden();
    await registerPage.waitForToast(messages.register.success);
    await expect(registerPage.successHeading).toBeVisible();
  });
});
