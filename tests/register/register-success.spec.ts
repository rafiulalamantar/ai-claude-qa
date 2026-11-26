// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';
import { newRegistration } from '../../test-data/users';

test.describe('Register', () => {
  test('Successful registration then login', async ({ page, registerPage, loginPage, dashboardPage }) => {
    const data = newRegistration();

    // 1. Open /client/auth/register; fill the form with unique valid data, tick the 18+ checkbox; click Register
    await registerPage.open();
    await expect(registerPage.heading).toBeVisible();
    await registerPage.register(data);

    // Observed: success toast, then the form is replaced by an "Account Created Successfully" panel
    // with a Login link (no automatic redirect).
    await registerPage.waitForToast(messages.register.success);
    await expect(registerPage.successHeading).toBeVisible();
    await registerPage.successLoginLink.click();
    await expect(page).toHaveURL(/\/client\/auth\/login/);

    // 2. Log in with the newly created credentials
    await loginPage.login({ email: data.email, password: data.password });
    await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
    await expect(dashboardPage.header.signOutButton).toBeVisible();
  });
});
