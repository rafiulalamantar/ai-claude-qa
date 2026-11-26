# CLAUDE.md

Playwright + TypeScript test project.

## Layout

- `tests/` — spec files (`*.spec.ts`). No locators here.
- `src/pages/` — page objects, each extends `BasePage`.
- `src/components/` — reusable UI parts (header, modal, table…) as component classes.
- `src/fixtures/` — `test.extend` fixtures that provide page objects.
- `test-data/` — static test data (no secrets).
- `specs/` — test plans (Markdown).

## Locators

- Priority: `getByRole` > `getByLabel` > `getByTestId` > `getByText`.
- CSS only as a last resort, with a comment saying why. **No XPath.**
- Locators live only in `src/pages` or `src/components`, never in spec files.

## Page objects & fixtures

- Every page object extends `BasePage`; shared UI goes in a component class.
- Page objects are injected via fixtures in `src/fixtures`. Never `new` a page object in a spec.
- Specs import `test` / `expect` from `src/fixtures`, not `@playwright/test`.

```ts
test('user can log in', async ({ loginPage }) => {
  await loginPage.login('user', 'pass');
  await expect(loginPage.welcome).toBeVisible();
});
```

## Waiting

- **No `waitForTimeout`.**
- Use web-first assertions (`await expect(locator).toBeVisible()`, `toHaveText`, `toHaveURL`…), which auto-retry.

## Healing failing tests

- **Never change an assertion or expected value to make a test pass.**
- Fix locators, waits, or test setup only.
- If the app itself looks broken, mark the test `test.fixme()` with a comment explaining what's wrong:

```ts
// FIXME: Submit returns 500 since checkout API change; expected order confirmation.
test.fixme('user can place an order', async ({ checkoutPage }) => { ... });
```

## Commands

- `npx playwright test` — run all tests
- `npx playwright test <file> --debug` — debug one spec
- `npx playwright show-report` — open the last HTML report
