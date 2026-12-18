import { createAction, createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from '../../auth/state/store';
import { deleteJournalPhoto, copyJournalPhoto } from '../services/journalImageStorage';
import type { PickedJournalPhoto } from '../services/journalImagePicker';
import { readJournalData, writeJournalData } from '../services/journalStorage';
import type { JournalEntry, JournalStorageData } from '../types';
import { validateJournalContent } from '../validation';

export type JournalStatus = 'idle' | 'loading' | 'ready' | 'error';

interface JournalState extends JournalStorageData {
  userId: number | null;
  status: JournalStatus;
  error: string | null;
}

interface JournalThunkConfig {
  state: RootState;
  rejectValue: string;
}

interface JournalMutationInput {
  userId: number;
  countryId: string;
}

interface SaveJournalInput extends JournalMutationInput {
  note: string;
  photo: PickedJournalPhoto | null;
  removePhoto: boolean;
}

interface JournalMutationResult {
  entry?: JournalEntry;
  countryId?: string;
  entries?: JournalEntry[];
  pendingPhotoDeletes: string[];
  error: string | null;
}

const initialState: JournalState = {
  userId: null,
  entries: [],
  pendingPhotoDeletes: [],
  status: 'idle',
  error: null,
};

const queuePhotoDelete = createAction<{ userId: number; uri: string }>(
  'journal/queuePhotoDelete',
);

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function cleanPendingPhotos(
  userId: number,
  entries: JournalEntry[],
  pendingPhotoDeletes: string[],
): Promise<{ pendingPhotoDeletes: string[]; error: string | null }> {
  return (async () => {
    if (pendingPhotoDeletes.length === 0) {
      return { pendingPhotoDeletes, error: null };
    }

    const remaining: string[] = [];
    let cleanupError: string | null = null;
    for (const uri of pendingPhotoDeletes) {
      try {
        await deleteJournalPhoto(uri);
      } catch (error) {
        remaining.push(uri);
        cleanupError ??= getErrorMessage(error, 'Could not remove an old journal photo.');
      }
    }

    try {
      await writeJournalData(userId, { entries, pendingPhotoDeletes: remaining });
    } catch (error) {
      return {
        pendingPhotoDeletes,
        error: getErrorMessage(error, 'Could not update journal photo storage.'),
      };
    }

    return { pendingPhotoDeletes: remaining, error: cleanupError };
  })();
}

export const hydrateJournal = createAsyncThunk<
  JournalMutationResult,
  number,
  JournalThunkConfig
>('journal/hydrate', async (userId, { rejectWithValue }) => {
  try {
    const data = await readJournalData(userId);
    const cleaned = await cleanPendingPhotos(userId, data.entries, data.pendingPhotoDeletes);
    return { entries: data.entries, ...cleaned };
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Could not restore your travel journal.'));
  }
});

export const saveJournalEntry = createAsyncThunk<
  JournalMutationResult,
  SaveJournalInput,
  JournalThunkConfig
>(
  'journal/saveEntry',
  async (
    { userId, countryId, note, photo, removePhoto },
    { dispatch, getState, rejectWithValue },
  ) => {
    const state = getState();
    const journal = state.journal;
    if (journal.userId !== userId || journal.status !== 'ready') {
      return rejectWithValue('Your travel journal is not ready to be updated yet.');
    }
    if (!state.favourites.countries.some((country) => country.countryId === countryId)) {
      return rejectWithValue('You can only create a travel journal for a favourite country.');
    }

    const trimmedNote = note.trim();
    const currentEntry = journal.entries.find((entry) => entry.countryId === countryId);
    const willHavePhoto = Boolean(photo || (!removePhoto && currentEntry?.photoUri));
    const contentError = validateJournalContent(trimmedNote, willHavePhoto);
    if (contentError) {
      return rejectWithValue(contentError);
    }

    let newPhotoUri: string | null = null;
    try {
      newPhotoUri = photo ? await copyJournalPhoto(photo, userId, countryId) : null;
      const photoUri = photo
        ? newPhotoUri
        : removePhoto
          ? null
          : currentEntry?.photoUri ?? null;
      const entry: JournalEntry = {
        userId,
        countryId,
        note: trimmedNote,
        photoUri,
        updatedAt: Date.now(),
      };
      const entries = currentEntry
        ? journal.entries.map((savedEntry) =>
            savedEntry.countryId === countryId ? entry : savedEntry,
          )
        : [entry, ...journal.entries];
      const pendingPhotoDeletes = [...journal.pendingPhotoDeletes];
      if (
        currentEntry?.photoUri &&
        currentEntry.photoUri !== photoUri &&
        !pendingPhotoDeletes.includes(currentEntry.photoUri)
      ) {
        pendingPhotoDeletes.push(currentEntry.photoUri);
      }

      await writeJournalData(userId, { entries, pendingPhotoDeletes });
      const cleanup = await cleanPendingPhotos(userId, entries, pendingPhotoDeletes);
      return { entry, ...cleanup };
    } catch (error) {
      let message = getErrorMessage(error, 'Could not save your travel journal.');
      if (newPhotoUri) {
        try {
          await deleteJournalPhoto(newPhotoUri);
        } catch (cleanupError) {
          dispatch(queuePhotoDelete({ userId, uri: newPhotoUri }));
          message = `${message} The newly copied photo could not be cleaned up: ${getErrorMessage(
            cleanupError,
            'unknown file error',
          )}`;
        }
      }
      return rejectWithValue(message);
    }
  },
);

export const deleteJournalEntry = createAsyncThunk<
  JournalMutationResult,
  JournalMutationInput,
  JournalThunkConfig
>(
  'journal/deleteEntry',
  async ({ userId, countryId }, { getState, rejectWithValue }) => {
    const journal = getState().journal;
    if (journal.userId !== userId || journal.status !== 'ready') {
      return rejectWithValue('Your travel journal is not ready to be updated yet.');
    }
    if (!getState().favourites.countries.some((country) => country.countryId === countryId)) {
      return rejectWithValue('You can only manage a travel journal for a favourite country.');
    }

    const entry = journal.entries.find((savedEntry) => savedEntry.countryId === countryId);
    if (!entry) {
      return rejectWithValue('This travel journal entry no longer exists.');
    }

    const entries = journal.entries.filter((savedEntry) => savedEntry.countryId !== countryId);
    const pendingPhotoDeletes = [...journal.pendingPhotoDeletes];
    if (entry.photoUri && !pendingPhotoDeletes.includes(entry.photoUri)) {
      pendingPhotoDeletes.push(entry.photoUri);
    }

    try {
      await writeJournalData(userId, { entries, pendingPhotoDeletes });
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not delete your travel journal.'));
    }

    const cleanup = await cleanPendingPhotos(userId, entries, pendingPhotoDeletes);
    return { countryId, ...cleanup };
  },
);

export const deleteJournalNote = createAsyncThunk<
  JournalMutationResult,
  JournalMutationInput,
  JournalThunkConfig
>(
  'journal/deleteNote',
  async ({ userId, countryId }, { getState, rejectWithValue }) => {
    const state = getState();
    const journal = state.journal;
    if (journal.userId !== userId || journal.status !== 'ready') {
      return rejectWithValue('Your travel journal is not ready to be updated yet.');
    }
    if (!state.favourites.countries.some((country) => country.countryId === countryId)) {
      return rejectWithValue('You can only manage a travel journal for a favourite country.');
    }

    const currentEntry = journal.entries.find((entry) => entry.countryId === countryId);
    if (!currentEntry?.note) {
      return rejectWithValue('This travel journal note no longer exists.');
    }

    const entry = currentEntry.photoUri
      ? { ...currentEntry, note: '', updatedAt: Date.now() }
      : undefined;
    const entries = entry
      ? journal.entries.map((savedEntry) =>
          savedEntry.countryId === countryId ? entry : savedEntry,
        )
      : journal.entries.filter((savedEntry) => savedEntry.countryId !== countryId);

    try {
      await writeJournalData(userId, {
        entries,
        pendingPhotoDeletes: journal.pendingPhotoDeletes,
      });
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not delete your travel journal note.'));
    }

    return {
      countryId,
      entry,
      entries,
      pendingPhotoDeletes: journal.pendingPhotoDeletes,
      error: null,
    };
  },
);

export const retryJournalStorage = createAsyncThunk<
  JournalMutationResult,
  number,
  JournalThunkConfig
>('journal/retryStorage', async (userId, { getState, rejectWithValue }) => {
  const journal = getState().journal;
  if (journal.userId !== userId || journal.status !== 'ready') {
    return rejectWithValue('Your travel journal is not ready to be updated yet.');
  }

  try {
    if (journal.pendingPhotoDeletes.length > 0) {
      const cleanup = await cleanPendingPhotos(
        userId,
        journal.entries,
        journal.pendingPhotoDeletes,
      );
      return cleanup;
    }

    await writeJournalData(userId, {
      entries: journal.entries,
      pendingPhotoDeletes: [],
    });
    return { pendingPhotoDeletes: [], error: null };
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Could not save your travel journal.'));
  }
});

const journalSlice = createSlice({
  name: 'journal',
  initialState,
  reducers: {
    clearJournal(state) {
      state.userId = null;
      state.entries = [];
      state.pendingPhotoDeletes = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(queuePhotoDelete, (state, action) => {
      if (
        state.userId === action.payload.userId &&
        state.status === 'ready' &&
        !state.pendingPhotoDeletes.includes(action.payload.uri)
      ) {
        state.pendingPhotoDeletes.push(action.payload.uri);
      }
    });
    builder
      .addCase(hydrateJournal.pending, (state, action) => {
        state.userId = action.meta.arg;
        state.entries = [];
        state.pendingPhotoDeletes = [];
        state.status = 'loading';
        state.error = null;
      })
      .addCase(hydrateJournal.fulfilled, (state, action) => {
        if (state.userId !== action.meta.arg) {
          return;
        }
        state.entries = action.payload.entries ?? [];
        state.pendingPhotoDeletes = action.payload.pendingPhotoDeletes;
        state.status = 'ready';
        state.error = action.payload.error;
      })
      .addCase(hydrateJournal.rejected, (state, action) => {
        if (state.userId !== action.meta.arg) {
          return;
        }
        state.status = 'error';
        state.error = action.payload ?? 'Could not restore your travel journal.';
      })
      .addCase(saveJournalEntry.pending, (state) => {
        state.error = null;
      })
      .addCase(saveJournalEntry.fulfilled, (state, action) => {
        if (state.userId !== action.meta.arg.userId || !action.payload.entry) {
          return;
        }
        const index = state.entries.findIndex(
          (entry) => entry.countryId === action.payload.entry?.countryId,
        );
        if (index >= 0) {
          state.entries[index] = action.payload.entry;
        } else {
          state.entries.unshift(action.payload.entry);
        }
        state.pendingPhotoDeletes = action.payload.pendingPhotoDeletes;
        state.error = action.payload.error;
      })
      .addCase(saveJournalEntry.rejected, (state, action) => {
        if (state.userId === action.meta.arg.userId && state.status === 'ready') {
          state.error = action.payload ?? 'Could not save your travel journal.';
        }
      })
      .addCase(deleteJournalEntry.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteJournalEntry.fulfilled, (state, action) => {
        if (state.userId !== action.meta.arg.userId || !action.payload.countryId) {
          return;
        }
        state.entries = state.entries.filter(
          (entry) => entry.countryId !== action.payload.countryId,
        );
        state.pendingPhotoDeletes = action.payload.pendingPhotoDeletes;
        state.error = action.payload.error;
      })
      .addCase(deleteJournalEntry.rejected, (state, action) => {
        if (state.userId === action.meta.arg.userId && state.status === 'ready') {
          state.error = action.payload ?? 'Could not delete your travel journal.';
        }
      })
      .addCase(deleteJournalNote.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteJournalNote.fulfilled, (state, action) => {
        if (state.userId !== action.meta.arg.userId) {
          return;
        }
        state.entries = action.payload.entries ?? state.entries;
        state.error = action.payload.error;
      })
      .addCase(deleteJournalNote.rejected, (state, action) => {
        if (state.userId === action.meta.arg.userId && state.status === 'ready') {
          state.error = action.payload ?? 'Could not delete your travel journal note.';
        }
      })
      .addCase(retryJournalStorage.pending, (state) => {
        state.error = null;
      })
      .addCase(retryJournalStorage.fulfilled, (state, action) => {
        if (state.userId === action.meta.arg) {
          state.pendingPhotoDeletes = action.payload.pendingPhotoDeletes;
          state.error = action.payload.error;
        }
      })
      .addCase(retryJournalStorage.rejected, (state, action) => {
        if (state.userId === action.meta.arg && state.status === 'ready') {
          state.error = action.payload ?? 'Could not save your travel journal.';
        }
      });
  },
});

export const { clearJournal } = journalSlice.actions;
export default journalSlice.reducer;
