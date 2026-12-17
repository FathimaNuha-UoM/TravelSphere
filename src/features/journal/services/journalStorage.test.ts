// Runtime validation coverage for user-scoped journal persistence and storage failures.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { readJournalData, writeJournalData } from './journalStorage';
import type { JournalEntry } from '../types';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));

const entry: JournalEntry = {
  userId: 32,
  countryId: 'JPN',
  note: 'Visit Kyoto again.',
  photoUri: 'file:///travel-journal/kyoto.jpg',
  updatedAt: 1_700_000_000_000,
};

describe('travel journal persistence', () => {
  beforeEach(() => {
    jest.mocked(AsyncStorage.getItem).mockReset();
    jest.mocked(AsyncStorage.setItem).mockReset();
  });

  it('restores the authenticated user’s records from a per-user key', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue(
      JSON.stringify({ version: 1, entries: [entry], pendingPhotoDeletes: [] }),
    );

    await expect(readJournalData(32)).resolves.toEqual({
      entries: [entry],
      pendingPhotoDeletes: [],
    });
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('@travelsphere/journal/v1/32');
  });

  it('rejects entries belonging to another user', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue(
      JSON.stringify({
        version: 1,
        entries: [{ ...entry, userId: 31 }],
        pendingPhotoDeletes: [],
      }),
    );

    await expect(readJournalData(32)).rejects.toThrow('unsupported data format');
  });

  it('surfaces journal storage failures', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValue(new Error('disk full'));

    await expect(
      writeJournalData(32, { entries: [entry], pendingPhotoDeletes: [] }),
    ).rejects.toThrow('disk full');
  });
});
