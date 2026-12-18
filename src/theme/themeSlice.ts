import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  readThemePreference,
  writeThemePreference,
  type ThemeMode,
} from './themeStorage';

export type ThemeStorageStatus = 'loading' | 'ready' | 'saving' | 'error';

interface ThemeState {
  mode: ThemeMode;
  status: ThemeStorageStatus;
  error: string | null;
}

const initialState: ThemeState = {
  mode: 'light',
  status: 'loading',
  error: null,
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Theme settings could not be saved.';
}

export const hydrateTheme = createAsyncThunk(
  'theme/hydrate',
  async () => await readThemePreference(),
);

export const saveThemePreference = createAsyncThunk(
  'theme/save',
  async (mode: ThemeMode, { rejectWithValue }) => {
    try {
      await writeThemePreference(mode);
      return mode;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateTheme.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(hydrateTheme.fulfilled, (state, action) => {
        state.mode = action.payload ?? 'light';
        state.status = 'ready';
      })
      .addCase(hydrateTheme.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Theme settings could not be restored.';
      })
      .addCase(saveThemePreference.pending, (state, action) => {
        state.mode = action.meta.arg;
        state.status = 'saving';
        state.error = null;
      })
      .addCase(saveThemePreference.fulfilled, (state) => {
        state.status = 'ready';
      })
      .addCase(saveThemePreference.rejected, (state, action) => {
        state.status = 'error';
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : action.error.message ?? 'Theme settings could not be saved.';
      });
  },
});

export default themeSlice.reducer;
