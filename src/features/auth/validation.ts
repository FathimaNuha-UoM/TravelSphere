import type { LoginCredentials, RegistrationInput } from './types';

export type LoginField = keyof LoginCredentials;
export type RegistrationField = keyof RegistrationInput | 'confirmPassword';
export type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[a-zA-Z0-9._-]{3,20}$/;

export function validateLogin(values: LoginCredentials): FieldErrors<LoginField> {
  const errors: FieldErrors<LoginField> = {};

  if (!values.username.trim()) {
    errors.username = 'Enter your username.';
  }
  if (!values.password) {
    errors.password = 'Enter your password.';
  }

  return errors;
}

export function validateRegistration(
  values: RegistrationInput,
  confirmPassword: string,
): FieldErrors<RegistrationField> {
  const errors: FieldErrors<RegistrationField> = {};
  const nameParts = values.fullName.trim().split(/\s+/).filter(Boolean);

  if (nameParts.length < 2) {
    errors.fullName = 'Enter your first and last name.';
  }
  if (!usernamePattern.test(values.username.trim())) {
    errors.username = 'Use 3–20 letters, numbers, dots, underscores, or hyphens.';
  }
  if (!emailPattern.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (values.password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  }
  if (confirmPassword !== values.password || !confirmPassword) {
    errors.confirmPassword = 'Passwords must match.';
  }

  return errors;
}
