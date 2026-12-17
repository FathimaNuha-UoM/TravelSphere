import AsyncStorage from '@react-native-async-storage/async-storage';
import { JOURNAL_NOTE_LIMIT, type JournalEntry, type JournalStorageData } from '../types';

const STORAGE_KEY_PREFIX = '@travelsphere/journal/v1/';
const pendingWrites = new Map<string, Promise<void>>();

interface StoredJournal extends JournalStorageData {
  version: 1;
}

function getStorageKey(userId: number): string {
  return `${STORAGE_KEY_PREFIX}${userId}`;
}

function isJournalEntry(value: unknown, userId: number): value is JournalEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const entry = value as Record<string, unknown>;
  return (
    entry.userId === userId &&
    typeof entry.countryId === 'string' &&
    entry.countryId.length > 0 &&
    typeof entry.note === 'string' &&
    entry.note.length <= JOURNAL_NOTE_LIMIT &&
    typeof entry.updatedAt === 'number' &&
    Number.isFinite(entry.updatedAt) &&
    (entry.photoUri === null || typeof entry.photoUri === 'string')
  );
}

export async function readJournalData(userId: number): Promise<JournalStorageData> {
  const serialized = await AsyncStorage.getItem(getStorageKey(userId));
  if (serialized === null) {
    return { entries: [], pendingPhotoDeletes: [] };
  }

  let stored: unknown;
  try {
    stored = JSON.parse(serialized);
  } catch {
    throw new Error('Your saved journal could not be read because its data is invalid.');
  }

  if (
    typeof stored !== 'object' ||
    stored === null ||
    !('version' in stored) ||
    stored.version !== 1 ||
    !('entries' in stored) ||
    !Array.isArray(stored.entries) ||
    !stored.entries.every((entry) => isJournalEntry(entry, userId)) ||
    !('pendingPhotoDeletes' in stored) ||
    !Array.isArray(stored.pendingPhotoDeletes) ||
    !stored.pendingPhotoDeletes.every((uri) => typeof uri === 'string')
  ) {
    throw new Error('Your saved journal uses an unsupported data format.');
  }

  const uniqueEntries = new Map<string, JournalEntry>();
  for (const entry of stored.entries) {
    uniqueEntries.set(entry.countryId, entry);
  }
  return {
    entries: [...uniqueEntries.values()],
    pendingPhotoDeletes: [...new Set(stored.pendingPhotoDeletes)],
  };
}

export async function writeJournalData(
  userId: number,
  data: JournalStorageData,
): Promise<void> {
  const key = getStorageKey(userId);
  const stored: StoredJournal = { version: 1, ...data };
  const serialized = JSON.stringify(stored);
  const previousWrite = pendingWrites.get(key) ?? Promise.resolve();
  const currentWrite = previousWrite
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(key, serialized));
  pendingWrites.set(key, currentWrite);

  try {
    await currentWrite;
  } catch (error) {
    throw new Error(
      error instanceof Error && error.message
        ? error.message
        : 'Could not save your travel journal.',
    );
  } finally {
    if (pendingWrites.get(key) === currentWrite) {
      pendingWrites.delete(key);
    }
  }
}
