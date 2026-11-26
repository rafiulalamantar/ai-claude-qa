# ShopSphere Login and Forms Test Plan

## Application Overview

ShopSphere (https://www.qapracticelabs.com, baseURL in playwright.config.ts) is a practice e-commerce app. Forms covered: Login (/client/auth/login), Register (/client/auth/register), Forgot/Reset Password (/client/auth/password-new). Feedback is shown through inline "*" messages (client-side) and role=alert toasts (server-side). Static data lives in test-data/ (e.g. test-data/users.ts): demo user demo@practice.test with the shared password shown on the login page (Demo@1234 is publicly displayed there; keep it in test-data, not secrets). Every scenario starts from a fresh browser context (logged out). Registration scenarios must use a unique generated email per run (e.g. qa+<timestamp>@example.com) and are cleaned up by the app after 30 days. Note: a validation bug found while exploring is flagged in each relevant scenario.

## Test Scenarios

### 1. Login

**Seed:** `tests/seed.spec.ts`

#### 1.1. Successful login with demo account

**File:** `tests/login/login-success.spec.ts`

**Steps:**
  1. Open /client/auth/login
    - expect: Heading 'Log in' visible; Email, Password fields, Login button, Forgot password and Register here links visible; demo account hint shown
  2. Fill Email with demo@practice.test and Password with the demo password from test-data; click Login
    - expect: Toast 'Login Successfully' appears
    - expect: URL becomes /client/dashboard/dash
    - expect: Header shows HOME, ORDERS, Cart 0, Sign Out

#### 1.2. Empty form shows required messages

**File:** `tests/login/login-empty.spec.ts`

**Steps:**
  1. Open login page and click Login with both fields empty
    - expect: Inline '*Email is required' and '*Password is required' appear
    - expect: No navigation; no network login call succeeds; URL stays on login

#### 1.3. Only email filled shows password required

**File:** `tests/login/login-missing-password.spec.ts`

**Steps:**
  1. Fill valid email only, click Login
    - expect: '*Password is required' shown; '*Email is required' not shown

#### 1.4. Only password filled shows email required

**File:** `tests/login/login-missing-email.spec.ts`

**Steps:**
  1. Fill password only, click Login
    - expect: '*Email is required' shown; password message not shown

#### 1.5. Invalid email format is rejected

**File:** `tests/login/login-invalid-email.spec.ts`

**Steps:**
  1. Enter 'abc' as email and 'x' as password, click Login
    - expect: Toast 'The user email field must be a valid email address.' appears
    - expect: User remains on login page
  2. Repeat with 'a@', '@b.com', 'a b@c.com'
    - expect: Each is rejected with an email-format error and no login occurs

#### 1.6. Wrong password for existing user

**File:** `tests/login/login-wrong-password.spec.ts`

**Steps:**
  1. Enter demo@practice.test with password 'Wrong@1234', click Login
    - expect: Toast 'Incorrect email or password.' appears
    - expect: Stays on login page; no token/session created (visiting /client/dashboard/dash redirects to login)

#### 1.7. Unknown email

**File:** `tests/login/login-unknown-email.spec.ts`

**Steps:**
  1. Enter nobody@example.com with any password, click Login
    - expect: Toast 'Incorrect email or password.' (same text as wrong password, no account enumeration)

#### 1.8. Case and whitespace handling of email/password

**File:** `tests/login/login-case-whitespace.spec.ts`

**Steps:**
  1. Login with DEMO@PRACTICE.TEST and correct password
    - expect: Record actual behaviour (success or failure) and assert it consistently
  2. Login with ' demo@practice.test ' (leading/trailing spaces)
    - expect: Document behaviour: trimmed success or error toast; no 500/unhandled error
  3. Login with correct email and password differing only by case (demo@1234)
    - expect: Login fails with 'Incorrect email or password.' (passwords are case sensitive)
  4. Login with password consisting only of spaces
    - expect: Rejected; no login

#### 1.9. Special characters and injection-like input

**File:** `tests/login/login-special-chars.spec.ts`

**Steps:**
  1. Enter email "' OR 1=1 --@x.com" and password "' OR '1'='1"
    - expect: Login rejected with error toast; no session
  2. Enter password '<script>alert(1)</script>'
    - expect: No dialog fires, no script injected; error toast shown

#### 1.10. Boundary: very long email and password

**File:** `tests/login/login-long-input.spec.ts`

**Steps:**
  1. Enter a 255-char valid-format email and a 1000-char password, click Login
    - expect: Request completes with a handled error (validation or incorrect credentials); no crash or hang; page remains usable

#### 1.11. Password field is masked

**File:** `tests/login/login-password-masked.spec.ts`

**Steps:**
  1. Type into the password field
    - expect: Input type is password; characters not visible as plain text

#### 1.12. Submit with Enter key

**File:** `tests/login/login-enter-key.spec.ts`

**Steps:**
  1. Fill valid credentials and press Enter in the password field
    - expect: Login succeeds and redirects to dashboard

#### 1.13. Repeated and double-click submission

**File:** `tests/login/login-repeat-submit.spec.ts`

**Steps:**
  1. Submit wrong credentials three times in a row
    - expect: Each attempt shows an error toast; no lockout or crash (record if a lockout exists)
  2. Fill valid credentials and double-click Login
    - expect: Single successful session; lands on dashboard once; no duplicate error toast

#### 1.14. Error then corrected credentials succeed

**File:** `tests/login/login-recover-after-error.spec.ts`

**Steps:**
  1. Submit wrong password, then correct the password and submit again
    - expect: Second attempt succeeds and dashboard loads

#### 1.15. Navigation links on login page

**File:** `tests/login/login-links.spec.ts`

**Steps:**
  1. Click 'Forgot password?'
    - expect: URL /client/auth/password-new, heading 'Forgot Password'
  2. Go back, click 'Register here'
    - expect: URL /client/auth/register, heading 'Register'

#### 1.16. Sign out and back-button behaviour

**File:** `tests/login/login-session-navigation.spec.ts`

**Steps:**
  1. Log in, click Sign Out
    - expect: Toast 'Logout Successfully'; URL /client/auth/login
  2. Press browser Back
    - expect: User is not shown dashboard content; stays on/redirects to login
  3. Navigate directly to /client/dashboard/dash while logged out
    - expect: Redirected to /client/auth/login

#### 1.17. Authenticated user visiting login page

**File:** `tests/login/login-while-authenticated.spec.ts`

**Steps:**
  1. Log in, then navigate to /client/auth/login
    - expect: Redirected to /client/dashboard/dash
  2. Navigate to /client/auth/register while logged in
    - expect: Observed: register page is displayed (no redirect), inconsistent with login. Decide whether this is expected; assert agreed behaviour or mark test.fixme

#### 1.18. Session persists on reload

**File:** `tests/login/login-reload.spec.ts`

**Steps:**
  1. Log in and reload the dashboard
    - expect: Still authenticated; dashboard shown

### 2. Register

**Seed:** `tests/seed.spec.ts`

#### 2.1. Successful registration then login

**File:** `tests/register/register-success.spec.ts`

**Steps:**
  1. Open /client/auth/register; fill First Name, Last Name, unique email, 10-digit phone, choose occupation (Doctor/Student/Engineer/Scientist), gender Male/Female, valid password (8+ with upper, lower, number, symbol) and matching confirm; tick 'I am 18 year or Older'; click Register
    - expect: Success feedback and redirect to login (verify exact toast text at implementation)
  2. Log in with the newly created credentials
    - expect: Login succeeds; dashboard loads

#### 2.2. Empty form shows all required messages

**File:** `tests/register/register-empty.spec.ts`

**Steps:**
  1. Open register page and click Register with nothing entered
    - expect: '*First Name is required', '*Last Name is required', '*Enter a valid email', '*Phone Number must be 10 digit', '*Please check above checkbox' are shown
    - expect: Observed: no inline messages appear for Password / Confirm Password (hint only) and none for Occupation or Gender; verify whether these are required and raise a bug if registration can proceed without them
    - expect: User stays on register page

#### 2.3. Invalid email formats

**File:** `tests/register/register-invalid-email.spec.ts`

**Steps:**
  1. Enter 'bad', 'a@', 'a@b', '@b.com', 'a b@c.com' in Email and submit
    - expect: '*Enter a valid email' shown for each invalid value
    - expect: Valid 'a@b.co' clears the message

#### 2.4. Phone number length and character rules

**File:** `tests/register/register-phone.spec.ts`

**Steps:**
  1. Enter '123' and submit
    - expect: '*Phone Number must be 10 digit'
  2. Type 11 digits
    - expect: Field is capped at 10 characters (maxlength 10)
  3. Enter 'abcdefghij'
    - expect: Observed BUG: letters are accepted and the 10-digit error is not shown. Expected non-numeric input rejected; mark test.fixme with a comment if still failing
  4. Enter '+123456789' and '12 34 56 78'
    - expect: Rejected with phone error (record actual behaviour)

#### 2.5. Password policy

**File:** `tests/register/register-password-policy.spec.ts`

**Steps:**
  1. Fill all other fields validly; try passwords 'abc', 'abcdefgh', 'ABCDEFGH', 'Abcdefgh', 'Abcdefg1' (no symbol), 'Ab1!' (7 chars or less)
    - expect: Each violates '8+ chars with upper, lower, number and symbol' and registration is refused with a clear message (record where message shows; observed no inline error for 'abc' when other fields invalid)
  2. Use exactly 8 chars 'Abcdef1!'
    - expect: Accepted (boundary)

#### 2.6. Password and confirm password mismatch

**File:** `tests/register/register-password-mismatch.spec.ts`

**Steps:**
  1. Fill all fields validly with password 'Abcdef1!' and confirm 'Abcdef1?'; tick checkbox; submit
    - expect: Error message about passwords not matching; no account created

#### 2.7. 18+ checkbox is mandatory

**File:** `tests/register/register-age-checkbox.spec.ts`

**Steps:**
  1. Fill every field validly but leave checkbox unticked; submit
    - expect: '*Please check above checkbox' shown; no account created
  2. Tick the checkbox and submit
    - expect: Message disappears; registration proceeds

#### 2.8. Duplicate email registration

**File:** `tests/register/register-duplicate-email.spec.ts`

**Steps:**
  1. Register using demo@practice.test with otherwise valid data
    - expect: Error toast stating the user already exists; no second account created

#### 2.9. Whitespace, special characters and long names

**File:** `tests/register/register-names-edge.spec.ts`

**Steps:**
  1. Enter first name '   ' (spaces only) and submit
    - expect: Treated as empty: '*First Name is required' (record actual behaviour)
  2. Enter names "O'Brien-Smith", 'José', '<b>x</b>'
    - expect: Accepted or rejected consistently; no script execution, HTML not rendered
  3. Enter 256-char first and last names
    - expect: Handled gracefully (validation message or accepted); no 500

#### 2.10. Repeated submission of register form

**File:** `tests/register/register-double-submit.spec.ts`

**Steps:**
  1. Fill valid unique data and double-click Register
    - expect: Only one account created; no duplicate-user error caused by the same user's second request being shown as a failure after success

#### 2.11. Register page navigation

**File:** `tests/register/register-navigation.spec.ts`

**Steps:**
  1. Click 'Login here'
    - expect: Navigates to /client/auth/login
  2. Press Back
    - expect: Returns to register page with empty form (or document retained values)

### 3. Forgot Password (password-new)

**Seed:** `tests/seed.spec.ts`

#### 3.1. Page layout

**File:** `tests/forgot-password/forgot-layout.spec.ts`

**Steps:**
  1. Open /client/auth/password-new from the login link
    - expect: Heading 'Forgot Password'; fields Email, Registered Phone Number, Password, Confirm Password; button 'Save New Password'; 'Back to login' link

#### 3.2. Empty submit

**File:** `tests/forgot-password/forgot-empty.spec.ts`

**Steps:**
  1. Click Save New Password with all fields empty
    - expect: Toast 'Please Enter Email' (observed; no inline * messages); no request succeeds

#### 3.3. Password mismatch

**File:** `tests/forgot-password/forgot-mismatch.spec.ts`

**Steps:**
  1. Fill valid email/phone, password 'Abcdef1!' and confirm 'Different1!'; submit
    - expect: Toast 'Password and Confirm Password must match with each other.'

#### 3.4. No account matches email and phone

**File:** `tests/forgot-password/forgot-no-match.spec.ts`

**Steps:**
  1. Enter nobody@example.com, phone 1234567890, matching valid passwords; submit
    - expect: Toast 'No account matches this email and mobile number.'
    - expect: Note: toasts from consecutive submissions can stack (the mismatch toast was still visible alongside the new one); assert on the specific text

#### 3.5. Wrong phone for a real account must not reset password

**File:** `tests/forgot-password/forgot-wrong-phone.spec.ts`

**Steps:**
  1. Use demo@practice.test with an incorrect phone; submit. Do NOT use the demo account with the correct phone (shared account)
    - expect: Error toast; demo password unchanged (verify afterwards by logging in with the demo password)

#### 3.6. Successful reset on a self-registered account

**File:** `tests/forgot-password/forgot-success.spec.ts`

**Steps:**
  1. Register a unique user, then reset its password using its email and phone
    - expect: Success toast and redirect to login (verify at implementation)
  2. Log in with the old password, then the new one
    - expect: Old password fails with 'Incorrect email or password.'; new password succeeds

#### 3.7. New password policy and invalid formats

**File:** `tests/forgot-password/forgot-validation.spec.ts`

**Steps:**
  1. Submit invalid email format, short phone '123', and weak password 'abc'
    - expect: Each is rejected with a clear message (record whether weak password is enforced as on register)

#### 3.8. Back to login link

**File:** `tests/forgot-password/forgot-back.spec.ts`

**Steps:**
  1. Click 'Back to login'
    - expect: URL /client/auth/login
