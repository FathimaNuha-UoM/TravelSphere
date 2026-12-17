// Runtime validation coverage for journal hydration, clearing, and serializable state.
import {
  clearJournal,
  hydrateJournal,
  default as journalReducer,
} from './journalSlice';
import type { JournalEntry } from '../types';

jest.mock('../services/journalImageStorage', () => ({
  copyJournalPhoto: jest.fn(),
  deleteJournalPhoto: jest.fn(),
}));
jest.mock('../services/journalStorage', () => ({
  readJournalData: jest.fn(),
  writeJournalData: jest.fn(),
}));

const userId = 32;
const entry: JournalEntry = {
  userId,
  countryId: 'JPN',
  note: 'Visit Kyoto again.',
  photoUri: 'file:///journal/kyoto.jpg',
  updatedAt: 1_700_000_000_000,
};

describe('travel journal state', () => {
  it('tracks hydration states and restores serializable user entries', () => {
    const requestId = 'journal-test';
    const loading = journalReducer(undefined, hydrateJournal.pending(requestId, userId));
    const ready = journalReducer(
      loading,
      hydrateJournal.fulfilled(
        { entries: [entry], pendingPhotoDeletes: [], error: null },
        requestId,
        userId,
      ),
    );

    expect(loading.status).toBe('loading');
    expect(ready.status).toBe('ready');
    expect(ready.entries).toEqual([entry]);
    expect(JSON.parse(JSON.stringify(ready))).toEqual(ready);
  });

  it('clears journal state when the authenticated user changes', () => {
    const loading = journalReducer(undefined, hydrateJournal.pending('journal-test', userId));
    const cleared = journalReducer(loading, clearJournal());

    expect(cleared.userId).toBeNull();
    expect(cleared.entries).toEqual([]);
    expect(cleared.status).toBe('idle');
  });
});
