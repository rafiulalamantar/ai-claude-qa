// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { newRegistration } from '../../test-data/users';

test.describe('Register', () => {
  test('Whitespace, special characters and long names', async ({ page, registerPage }) => {
    let scriptDialogs = 0;
    page.on('dialog', async (dialog) => {
      scriptDialogs++;
      await dialog.dismiss();
    });

    await registerPage.open();

    // 1. Enter first name '   ' (spaces only) and submit
    // Plan: treated as empty. (Observed API: 422 "The first name field is required.")
    await registerPage.register(newRegistration({ firstName: '   ' }));
    await expect(registerPage.fieldError(messages.register.firstNameRequired)).toBeVisible();
    await expect(page).toHaveURL(/\/client\/auth\/register/);

    // 2. Names with special characters are accepted (observed API: 201) and never execute scripts
    for (const [firstName, lastName] of [
      ["O'Brien-Smith", 'José'],
      ['<b>x</b>', '<b>x</b>'],
    ]) {
      await registerPage.open();
      await registerPage.register(newRegistration({ firstName, lastName }));
      await registerPage.waitForToast(messages.register.success);
      await expect(registerPage.successHeading).toBeVisible();
      await registerPage.open();
    }

    // 3. 256-char first and last names are handled gracefully with a validation message (observed API: 422)
    await registerPage.register(newRegistration({ firstName: 'a'.repeat(256), lastName: 'b'.repeat(256) }));
    await registerPage.waitForToast(messages.register.nameTooLong);
    await expect(page).toHaveURL(/\/client\/auth\/register/);

    expect(scriptDialogs).toBe(0);
  });
});
