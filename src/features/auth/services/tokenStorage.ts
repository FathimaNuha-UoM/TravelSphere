import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { AuthTokens } from '../types';

const TOKEN_STORAGE_KEY = 'travelsphere.auth.tokens';
let webTokens: AuthTokens | null = null;

function isAuthTokens(value: unknown): value is AuthTokens {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const tokens = value as Partial<AuthTokens>;
  return (
    typeof tokens.accessToken === 'string' &&
    tokens.accessToken.length > 0 &&
    typeof tokens.refreshToken === 'string' &&
    tokens.refreshToken.length > 0
  );
}

export async function readAuthTokens(): Promise<AuthTokens | null> {
  if (Platform.OS === 'web') {
    return webTokens;
  }

  const storedValue = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
  if (!storedValue) {
    return null;
  }

  let parsedValue: unknown;
  try {
    parsedValue = JSON.parse(storedValue);
  } catch {
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
    throw new Error('Saved sign-in data was unreadable. Please sign in again.');
  }

  if (!isAuthTokens(parsedValue)) {
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
    throw new Error('Saved sign-in data was invalid. Please sign in again.');
  }

  return parsedValue;
}

export async function saveAuthTokens(tokens: AuthTokens): Promise<void> {
  if (Platform.OS === 'web') {
    webTokens = tokens;
    return;
  }

  await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

export async function clearAuthTokens(): Promise<void> {
  if (Platform.OS === 'web') {
    webTokens = null;
    return;
  }

  await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
}
