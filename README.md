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
src/support/      test infrastructure (auth rate limiter)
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

## Installation

### Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| [Node.js](https://nodejs.org/) | 18 or newer (LTS recommended) | Running the tests |
| npm | Comes with Node.js | Installing dependencies |
| Git | Any recent version | Cloning the repo |
| [Claude Code](https://claude.com/claude-code) | Latest | Optional: only for the AI agents below |

Check what you have:

```bash
node --version
npm --version
git --version
```

### 1. Clone the repository

```bash
git clone <repo-url> ai-claude-qa
cd ai-claude-qa
```

### 2. Install dependencies

```bash
npm ci
```

`npm ci` installs the exact versions from `package-lock.json`: `@playwright/test` and `@types/node`. Use `npm install` instead if you want to update the lock file.

### 3. Install the browsers

```bash
npx playwright install --with-deps
```

This downloads Chromium, Firefox and WebKit. `--with-deps` also installs the system libraries the browsers need, which matters on Linux and CI. On macOS and Windows, `npx playwright install` is enough.

To install only one browser:

```bash
npx playwright install chromium
```

### 4. Check the setup

```bash
npx playwright test tests/seed.spec.ts --project=chromium
```

It should print `1 passed`. The seed test opens the login page at `https://www.qapracticelabs.com`, the `baseURL` in `playwright.config.ts`. You need internet access, since the tests run against the live site.

### 5. Optional: set up the AI agents

You only need this to plan, generate or heal tests with AI. Running the tests doesn't need it.

1. Install Claude Code: `npm install -g @anthropic-ai/claude-code`.
2. Start it in the project folder: `claude`.
3. Approve the `playwright-test` MCP server when Claude Code asks. It's defined in `.mcp.json` and starts with `npx playwright run-test-mcp-server`.
4. Run `/agents` to check that the three Playwright agents are listed.

See [Playwright agents](#playwright-agents) for how to use them.

## Running tests

```bash
npx playwright test                                   # all tests, all browsers
npx playwright test tests/login --project=chromium    # one suite, one browser
npx playwright test <file> --debug                    # debug one spec
npx playwright show-report                            # open the last HTML report
```

### Auth rate limit

The site allows **10 auth requests per minute per IP**. Login, logout, register and password reset share that limit across all accounts, and requests over it get `429 Too Many Attempts`. The suite handles this in [`src/support/authRateLimit.ts`](src/support/authRateLimit.ts), in two layers:

1. **Throttle before submitting.** Page objects call `waitForAuthSlot()` before clicking Login, Sign Out, Register or Save New Password. Attempts are counted in a lock-protected file in the OS temp folder, so all workers and browser projects share one budget of 9 per minute. The spec's `expect` timers start only once the request can go through, and the test timeout grows by the time spent waiting.
2. **Retry on `429`.** An automatic fixture (`authRetry` in `src/fixtures`) catches any `429` that still gets through, waits for the `Retry-After` the server sends, and replays the request before the page sees it.

So specs submit forms through page-object methods (`loginPage.submit()`, `submitWithEnter()`, `doubleClickSubmit()`, `registerPage.submit()` …), never by clicking the button directly.

Because of the limit, a full auth run takes several minutes; that is the site's limit, not slow tests. To change the budget (for example if the limit is raised), set `AUTH_RATE_LIMIT`:

```bash
AUTH_RATE_LIMIT=50 npx playwright test
```

## Playwright agents

This suite was built with the three [Playwright test agents](https://playwright.dev/docs/test-agents), running inside Claude Code. They're defined in `.claude/agents/` and were created with:

```bash
npx playwright init-agents --loop=claude
```

That command writes the agent files and `.mcp.json`. The agents drive a real browser through the `playwright-test` MCP server, so they work from what the page actually shows rather than guessing.

| Agent | File | What it does | Input | Output |
|---|---|---|---|---|
| **Planner** | `playwright-test-planner.md` | Explores the site in a browser and writes a test plan | A seed test and a goal | A Markdown plan in `specs/` |
| **Generator** | `playwright-test-generator.md` | Carries out each plan step in the browser and turns the steps into a spec | A plan scenario | One `*.spec.ts` per scenario |
| **Healer** | `playwright-test-healer.md` | Runs failing tests, replays them, looks at the live page and fixes the cause | Failing tests | Fixed locators, waits or setup, or `test.fixme` |

### The seed test

`tests/seed.spec.ts` is where every agent session starts. It imports from `src/fixtures` and opens the login page, so the agents begin in the right place and copy the project's fixture pattern.

### Workflow

Each step is a prompt in Claude Code:

**1. Plan**

```text
Use the playwright-test-planner agent.
Seed test: tests/seed.spec.ts
Explore the login and form features of the site and create a test plan covering
happy paths, validation errors and edge cases.
Save it as specs/login-and-forms.md.
```

**2. Generate**

```text
Use the playwright-test-generator agent.
Generate tests for the scenarios in specs/login-and-forms.md.
Follow CLAUDE.md strictly: reuse existing page objects, create new ones only if missing,
inject them via fixtures, and keep specs free of locators.
```

**3. Heal**

```text
Use the playwright-test-healer agent.
Run the tests in tests/login/, find the failures, replay them, and fix them.
Only fix locators, waits or navigation. Do not change any assertion.
```

`CLAUDE.md` is loaded into every session, so the agents follow the project rules: where locators live, which locators to prefer, and never changing an assertion to make a test pass.

### Healing example

To test the healer, the login button locator in `LoginPage.ts` was broken on purpose. 14 Login tests failed. The healer looked at the live page, saw that the button is named `Login`, and fixed one line:

```diff
-    this.loginButton = page.getByRole('button', { name: 'Log in now', exact: true });
+    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
```

All 18 Login specs use the button through `loginPage`, so this one change fixed every one of them, and no spec file changed.

### Lessons from using the agents

- **The generator only writes spec files.** It can't create page objects or fixtures, so add those first and tell the generator which API to use.
- **Run browser agents one at a time.** Parallel agents share one MCP browser and navigate it away from each other's pages.
- **Check what the agents assumed.** Where the generator couldn't observe something, it guessed. For example, it assumed registration redirects to login, but the app shows a success panel instead. Run every generated spec and fix guesses like this.
- **Tell the healer about the rate limit.** Otherwise it may try to "fix" failures caused by `429` responses, which aren't test bugs. The limiter in `src/support/` now handles them.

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
