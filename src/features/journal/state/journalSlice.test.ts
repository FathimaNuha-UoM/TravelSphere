// Runtime validation coverage for journal hydration, clearing, and serializable state.
import { configureStore, type Reducer } from '@reduxjs/toolkit';
import {
  clearJournal,
  hydrateJournal,
  saveJournalEntry,
  deleteJournalNote,
  default as journalReducer,
} from './journalSlice';
import {
  clearFavourites,
  hydrateFavourites,
  default as favouritesReducer,
} from '../../favourites/state/favouritesSlice';
import type { RootState } from '../../auth/state/store';
import { copyJournalPhoto, deleteJournalPhoto } from '../services/journalImageStorage';
import { writeJournalData } from '../services/journalStorage';
import type { JournalEntry } from '../types';

jest.mock('../services/journalImageStorage', () => ({
  copyJournalPhoto: jest.fn(),
  deleteJournalPhoto: jest.fn(),
}));
jest.mock('../services/journalStorage', () => ({
  readJournalData: jest.fn(),
  writeJournalData: jest.fn(),
}));
jest.mock('../../favourites/services/favouritesStorage', () => ({
  readFavoriteCountries: jest.fn(),
  writeFavoriteCountries: jest.fn(),
}));

const userId = 32;
const country = {
  countryId: 'JPN',
  name: 'Japan',
  capital: 'Tokyo',
  region: 'Asia',
  flagUrl: null,
};
const entry: JournalEntry = {
  userId,
  countryId: 'JPN',
  note: 'Visit Kyoto again.',
  photoUri: 'file:///journal/kyoto.jpg',
  updatedAt: 1_700_000_000_000,
};

const testRootReducer: Reducer<RootState> = (state, action) => ({
  ...(state ?? ({} as RootState)),
  journal: journalReducer(state?.journal, action),
  favourites: favouritesReducer(state?.favourites, action),
});

function prepareJournalStore(entries: JournalEntry[] = []) {
  const testStore = configureStore({ reducer: testRootReducer });
  testStore.dispatch(clearJournal());
  testStore.dispatch(clearFavourites());
  testStore.dispatch(hydrateJournal.pending('journal-test', userId));
  testStore.dispatch(
    hydrateJournal.fulfilled(
      { entries, pendingPhotoDeletes: [], error: null },
      'journal-test',
      userId,
    ),
  );
  testStore.dispatch(hydrateFavourites.pending('favourites-test', userId));
  testStore.dispatch(
    hydrateFavourites.fulfilled([country], 'favourites-test', userId),
  );
  return testStore;
}

describe('travel journal state', () => {
  beforeEach(() => {
    jest.mocked(writeJournalData).mockReset();
    jest.mocked(deleteJournalPhoto).mockReset();
    jest.mocked(copyJournalPhoto).mockReset();
  });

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

  it('saves a personal note without requiring a photo', async () => {
    const testStore = prepareJournalStore();

    await expect(
      testStore
        .dispatch(
          saveJournalEntry({
            userId,
            countryId: 'JPN',
            note: 'Walked through Kyoto at sunrise.',
            photo: null,
            removePhoto: false,
          }),
        )
        .unwrap(),
    ).resolves.toMatchObject({
      entry: {
        userId,
        countryId: 'JPN',
        note: 'Walked through Kyoto at sunrise.',
        photoUri: null,
      },
    });

    expect(writeJournalData).toHaveBeenCalledWith(
      userId,
      expect.objectContaining({
        entries: [
          expect.objectContaining({
            userId,
            countryId: 'JPN',
            note: 'Walked through Kyoto at sunrise.',
            photoUri: null,
          }),
        ],
      }),
    );
    expect(copyJournalPhoto).not.toHaveBeenCalled();
  });

  it('deletes a note while retaining its saved photo', async () => {
    const testStore = prepareJournalStore([entry]);

    await testStore
      .dispatch(deleteJournalNote({ userId, countryId: 'JPN' }))
      .unwrap();

    expect(writeJournalData).toHaveBeenCalledWith(
      userId,
      expect.objectContaining({
        entries: [
          expect.objectContaining({
            ...entry,
            note: '',
            photoUri: entry.photoUri,
            updatedAt: expect.any(Number),
          }),
        ],
      }),
    );
    expect(deleteJournalPhoto).not.toHaveBeenCalled();
  });

  it('removes an empty note-only entry without affecting other entries', async () => {
    const otherEntry = { ...entry, countryId: 'AUS' };
    const testStore = prepareJournalStore([{ ...entry, photoUri: null }, otherEntry]);

    await testStore
      .dispatch(deleteJournalNote({ userId, countryId: 'JPN' }))
      .unwrap();

    expect(writeJournalData).toHaveBeenCalledWith(
      userId,
      expect.objectContaining({ entries: [otherEntry] }),
    );
  });
});
