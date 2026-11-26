import { test, expect } from '../src/fixtures';

test.describe('Test group', () => {
  test('seed', async ({ loginPage }) => {
    // Every scenario starts logged out on the login page.
    await loginPage.open();
    await expect(loginPage.heading).toBeVisible();
  });
});
