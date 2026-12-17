export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse extends AuthUser, AuthTokens {}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegistrationInput {
  fullName: string;
  username: string;
  email: string;
  password: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export interface RegistrationResponse extends AuthUser {
  password?: string;
}
