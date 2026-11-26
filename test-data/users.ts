import type { User } from '../src/pages/LoginPage';
import type { RegistrationData } from '../src/pages/RegisterPage';

/**
 * Shared demo account. Its credentials are printed publicly on the login page,
 * so they are not a secret. Never reset its password (see specs/login-and-forms.md 3.5).
 */
export const demoUser: User = {
  email: 'demo@practice.test',
  password: 'Demo@1234',
};

/** Valid password matching the policy "8+ chars with upper, lower, number and symbol". */
export const validPassword = 'Abcdef1!';

/** A unique, fully valid registration. Call per test so each run gets a fresh email and phone. */
export function newRegistration(overrides: Partial<RegistrationData> = {}): RegistrationData {
  const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return {
    firstName: 'Qa',
    lastName: 'Tester',
    email: `qa+${id}@example.com`,
    phone: `9${id.slice(-9)}`,
    occupation: 'Engineer',
    gender: 'Male',
    password: validPassword,
    confirmPassword: validPassword,
    isAdult: true,
    ...overrides,
  };
}
