// spec: specs/login-and-forms.md
// seed: tests/seed.spec.ts
import { test, expect } from '../../src/fixtures';

test.describe('Login', () => {
  test('Special characters and injection-like input', async ({ page, loginPage, dashboardPage }) => {
    let dialogFired = false;
    page.on('dialog', async (dialog) => {
      dialogFired = true;
      await dialog.dismiss();
    });

    await loginPage.open();

    // 1. Enter email "' OR 1=1 --@x.com" and password "' OR '1'='1"
    await loginPage.login({ email: "' OR 1=1 --@x.com", password: "' OR '1'='1" });
    await loginPage.waitForToast(undefined, 15_000);
    await expect(page).toHaveURL(/\/client\/auth\/login/);
    await expect(dashboardPage.header.signOutButton).toHaveCount(0);
    await loginPage.waitForToastToDisappear(undefined, 15_000);

    // 2. Enter password '<script>alert(1)</script>'
    await loginPage.login({ email: 'nobody@example.com', password: '<script>alert(1)</script>' });
    await loginPage.waitForToast(undefined, 15_000);
    await expect(page).toHaveURL(/\/client\/auth\/login/);
    expect(dialogFired).toBe(false);
  });
});
