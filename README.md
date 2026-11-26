# ai-claude-qa

End-to-end tests for the auth flows of [ShopSphere](https://www.qapracticelabs.com), a practice e-commerce app, written with **Playwright + TypeScript** using the Page Object Model.

The suite was planned, generated and healed with Claude Code and the Playwright test agents (planner → generator → healer), then reviewed and run against the live site.

## Coverage

37 scenarios from the test plan in [`specs/login-and-forms.md`](specs/login-and-forms.md):

| Suite | Folder | Specs | What it covers |
|---|---|---|---|
| Login | `tests/login/` | 18 | Demo login, required fields, invalid email, wrong/unknown credentials, case and whitespace, injection-like input, long input, masked password, Enter key, double submit, links, sign-out and Back, session on reload |
| Register | `tests/register/` | 11 | Successful sign-up then login, required fields, email/phone rules, password policy and mismatch, 18+ checkbox, duplicate email, name edge cases, double submit, navigation |
| Forgot Password | `tests/forgot-password/` | 8 | Layout, empty submit, mismatch, no matching account, wrong phone, successful reset on a fresh account, validation, back link |

## Project layout

```
tests/            spec files (*.spec.ts) — no locators here
src/pages/        page objects, each extends BasePage
src/components/   reusable UI parts (e.g. HeaderComponent)
src/fixtures/     test.extend fixtures that inject page objects
test-data/        static test data: users, expected messages (no secrets)
specs/            test plans (Markdown)
.claude/agents/   Playwright planner / generator / healer agent definitions
```

Specs never create page objects or locators themselves. They get page objects from fixtures:

```ts
import { test, expect } from '../../src/fixtures';
import { demoUser } from '../../test-data/users';
import { messages } from '../../test-data/messages';

test('Successful login with demo account', async ({ page, loginPage }) => {
  await loginPage.open();
  await loginPage.login(demoUser);
  await loginPage.waitForToast(messages.login.success);
  await expect(page).toHaveURL(/\/client\/dashboard\/dash/);
});
```

So when the UI changes, the fix goes in one page object, not in every spec.

## Getting started

Requires Node.js 18+.

```bash
npm install
npx playwright install
```

## Running tests

```bash
npx playwright test                                   # all tests, all browsers
npx playwright test tests/login --project=chromium    # one suite, one browser
npx playwright test <file> --debug                    # debug one spec
npx playwright show-report                            # open the last HTML report
```

> **Login rate limit:** the site allows **10 login attempts per minute per IP**, across all accounts, and then returns `429 Too Many Attempts`. A full run of the Login suite makes more attempts than that, so for a reliable run use one browser and one worker:
>
> ```bash
> npx playwright test tests/login --project=chromium --workers=1
> ```
>
> Even then, some login tests can hit the limit. Failures where the expected toast never appears are usually this, not a real bug.

## Conventions

Full rules are in [`CLAUDE.md`](CLAUDE.md). In short:

- Locator priority: `getByRole` > `getByLabel` > `getByTestId` > `getByText`. CSS only as a last resort; no XPath.
- Locators live only in `src/pages` and `src/components`.
- No `waitForTimeout`; use web-first assertions (`toBeVisible`, `toHaveURL`, …).
- When healing a failing test, never change an assertion or expected value. Fix locators, waits or setup, or mark the test `test.fixme()` if the app is broken.

## Known app issues

These tests are marked `test.fixme` because the app looks broken:

| Test | Issue |
|---|---|
| `tests/register/register-phone.spec.ts` | Phone field accepts letters; no "must be 10 digit" error |
| `tests/register/register-password-policy.spec.ts` | Weak passwords show no error on the Register form |
| `tests/login/login-while-authenticated.spec.ts` | Logged-in users are redirected away from login, but not from register |

## Test data

- `test-data/users.ts` has the shared demo account (its credentials are shown publicly on the login page) and `newRegistration()`, which builds a unique user per run.
- Registration tests create real accounts on the practice site; the app deletes them after 30 days.
- The demo account's password is never reset by these tests.
