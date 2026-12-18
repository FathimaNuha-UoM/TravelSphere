import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FavoriteCountry } from '../types';

const STORAGE_KEY_PREFIX = '@travelsphere/favourites/v1/';
const pendingWrites = new Map<string, Promise<void>>();

interface StoredFavourites {
  version: 1;
  countries: FavoriteCountry[];
}

function getStorageKey(userId: number): string {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

function isOptionalString(value: unknown): value is string | null {
  return value === null || typeof value === 'string';
}

function isFavoriteCountry(value: unknown): value is FavoriteCountry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const country = value as Record<string, unknown>;
  return (
    typeof country.countryId === 'string' &&
    country.countryId.length > 0 &&
    isOptionalString(country.name) &&
    isOptionalString(country.capital) &&
    isOptionalString(country.region) &&
    isOptionalString(country.flagUrl) &&
    (!('flagSvgUrl' in country) || isOptionalString(country.flagSvgUrl))
  );
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export async function readFavoriteCountries(userId: number): Promise<FavoriteCountry[]> {
  const serialized = await AsyncStorage.getItem(getStorageKey(userId));
  if (serialized === null) {
    return [];
  }

  let stored: unknown;
  try {
    stored = JSON.parse(serialized);
  } catch {
    throw new Error('Saved favourites could not be read because the stored data is invalid.');
  }

  if (
    typeof stored !== 'object' ||
    stored === null ||
    !('version' in stored) ||
    stored.version !== 1 ||
    !('countries' in stored) ||
    !Array.isArray(stored.countries) ||
    !stored.countries.every(isFavoriteCountry)
  ) {
    throw new Error('Saved favourites use an unsupported data format.');
  }

  const uniqueCountries = new Map<string, FavoriteCountry>();
  for (const country of stored.countries) {
    uniqueCountries.set(country.countryId, country);
  }
  return [...uniqueCountries.values()];
}

export async function writeFavoriteCountries(
  userId: number,
  countries: FavoriteCountry[],
): Promise<void> {
  const key = getStorageKey(userId);
  const stored: StoredFavourites = { version: 1, countries };
  const serialized = JSON.stringify(stored);
  const previousWrite = pendingWrites.get(key) ?? Promise.resolve();
  const currentWrite = previousWrite
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(key, serialized));
  pendingWrites.set(key, currentWrite);

  try {
    await currentWrite;
  } catch (error) {
    throw new Error(getErrorMessage(error, 'Could not save your favourites.'));
  } finally {
    if (pendingWrites.get(key) === currentWrite) {
      pendingWrites.delete(key);
    }
  }
}
