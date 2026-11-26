/** User-facing messages observed on ShopSphere auth pages. */
export const messages = {
  login: {
    success: 'Login Successfully',
    logout: 'Logout Successfully',
    invalidEmail: 'The user email field must be a valid email address.',
    incorrectCredentials: 'Incorrect email or password.',
    emailRequired: '*Email is required',
    passwordRequired: '*Password is required',
  },
  register: {
    firstNameRequired: '*First Name is required',
    lastNameRequired: '*Last Name is required',
    invalidEmail: '*Enter a valid email',
    invalidPhone: '*Phone Number must be 10 digit',
    checkboxRequired: '*Please check above checkbox',
    success: 'Registered Successfully',
    duplicateEmail: 'User already exists with this Email Id!',
    passwordMismatch: 'Password and Confirm Password must match with each other.',
    weakPassword: /The user password field must/,
    nameTooLong: /must not be greater than 60 characters/,
  },
  forgotPassword: {
    emailRequired: 'Please Enter Email',
    passwordMismatch: 'Password and Confirm Password must match with each other.',
    noMatch: 'No account matches this email and mobile number.',
    success: 'Password Changed Successfully',
    invalidPhone: 'The user mobile field must be 10 digits.',
    shortPassword: 'The user password field must be at least 8 characters.',
  },
} as const;
