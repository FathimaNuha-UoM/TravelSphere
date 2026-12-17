// Runtime validation coverage for login and registration validation.
import { validateLogin, validateRegistration } from './validation';

describe('login validation', () => {
  it('requires a username and password', () => {
    expect(validateLogin({ username: '  ', password: '' })).toEqual({
      username: 'Enter your username.',
      password: 'Enter your password.',
    });
  });

  it('accepts a complete login', () => {
    expect(validateLogin({ username: 'emilys', password: 'emilyspass' })).toEqual({});
  });
});

describe('registration validation', () => {
  const validRegistration = {
    fullName: 'Alex Morgan',
    username: 'alex.morgan',
    email: 'alex@example.com',
    password: 'travel123',
  };

  it('reports invalid identity fields and mismatched passwords', () => {
    expect(
      validateRegistration(
        {
          ...validRegistration,
          fullName: 'Alex',
          username: 'a',
          email: 'not-an-email',
          password: 'short',
        },
        'different',
      ),
    ).toEqual({
      fullName: 'Enter your first and last name.',
      username: 'Use 3–20 letters, numbers, dots, underscores, or hyphens.',
      email: 'Enter a valid email address.',
      password: 'Use at least 8 characters.',
      confirmPassword: 'Passwords must match.',
    });
  });

  it('accepts a valid registration with matching passwords', () => {
    expect(validateRegistration(validRegistration, validRegistration.password)).toEqual({});
  });
});
