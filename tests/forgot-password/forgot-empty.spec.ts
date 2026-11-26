// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts

import { test, expect } from '../../src/fixtures';
import { messages } from '../../test-data/messages';

test.describe('Forgot Password', () => {
  test('Empty submit', async ({ forgotPasswordPage, page }) => {
    await forgotPasswordPage.open();

    // 1. Click Save New Password with all fields empty
    await forgotPasswordPage.submit();

    await expect(await forgotPasswordPage.waitForToast(messages.forgotPassword.emailRequired)).toBeVisible();
    // No request succeeds: still on the forgot password page.
    await expect(page).toHaveURL(/\/client\/auth\/password-new$/);
  });
});
