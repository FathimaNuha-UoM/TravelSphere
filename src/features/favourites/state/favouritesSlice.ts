import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../auth/state/store';
import { readFavoriteCountries, writeFavoriteCountries } from '../services/favouritesStorage';
import type { FavoriteCountry } from '../types';

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

interface FavouritesState {
  userId: number | null;
  countries: FavoriteCountry[];
  status: LoadStatus;
  error: string | null;
}

interface FavouritesThunkConfig {
  state: RootState;
  rejectValue: string;
}

interface ToggleFavoriteInput {
  userId: number;
  country: FavoriteCountry;
}

const initialState: FavouritesState = {
  userId: null,
  countries: [],
  status: 'idle',
  error: null,
};

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export const hydrateFavourites = createAsyncThunk<
  FavoriteCountry[],
  number,
  FavouritesThunkConfig
>('favourites/hydrate', async (userId, { rejectWithValue }) => {
  try {
    return await readFavoriteCountries(userId);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Could not restore your saved favourites.'));
  }
});

export const persistFavourites = createAsyncThunk<void, number, FavouritesThunkConfig>(
  'favourites/persist',
  async (userId, { getState, rejectWithValue }) => {
    const favourites = getState().favourites;
    if (favourites.userId !== userId || favourites.status !== 'ready') {
      return rejectWithValue('Your saved favourites are not ready to be updated yet.');
    }

    try {
      await writeFavoriteCountries(userId, favourites.countries);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, 'Could not save your favourites.'));
    }
  },
);

export const toggleFavourite = createAsyncThunk<
  void,
  ToggleFavoriteInput,
  FavouritesThunkConfig
>('favourites/toggle', async ({ userId, country }, { dispatch, getState, rejectWithValue }) => {
  const favourites = getState().favourites;
  if (favourites.userId !== userId || favourites.status !== 'ready') {
    return rejectWithValue('Your saved favourites are not ready to be updated yet.');
  }

  dispatch(favouritesSlice.actions.toggleCountry({ userId, country }));

  try {
    await writeFavoriteCountries(userId, getState().favourites.countries);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Could not save your favourites.'));
  }
});

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    clearFavourites(state) {
      state.userId = null;
      state.countries = [];
      state.status = 'idle';
      state.error = null;
    },
    toggleCountry(state, action: PayloadAction<ToggleFavoriteInput>) {
      const { country, userId } = action.payload;
      if (state.userId !== userId || state.status !== 'ready') {
        return;
      }

      const existingIndex = state.countries.findIndex(
        (savedCountry) => savedCountry.countryId === country.countryId,
      );
      if (existingIndex >= 0) {
        state.countries = state.countries.filter(
          (savedCountry) => savedCountry.countryId !== country.countryId,
        );
      } else {
        state.countries.unshift(country);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateFavourites.pending, (state, action) => {
        state.userId = action.meta.arg;
        state.countries = [];
        state.status = 'loading';
        state.error = null;
      })
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        if (state.userId !== action.meta.arg) {
          return;
        }
        state.countries = action.payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(hydrateFavourites.rejected, (state, action) => {
        if (state.userId !== action.meta.arg) {
          return;
        }
        state.status = 'error';
        state.error = action.payload ?? 'Could not restore your saved favourites.';
      })
      .addCase(persistFavourites.fulfilled, (state, action) => {
        if (state.userId === action.meta.arg) {
          state.error = null;
        }
      })
      .addCase(persistFavourites.rejected, (state, action) => {
        if (state.userId === action.meta.arg && state.status === 'ready') {
          state.error = action.payload ?? 'Could not save your favourites.';
        }
      })
      .addCase(toggleFavourite.fulfilled, (state, action) => {
        if (state.userId === action.meta.arg.userId) {
          state.error = null;
        }
      })
      .addCase(toggleFavourite.rejected, (state, action) => {
        if (state.userId === action.meta.arg.userId && state.status === 'ready') {
          state.error = action.payload ?? 'Could not save your favourites.';
        }
      });
  },
});

export const { clearFavourites, toggleCountry } = favouritesSlice.actions;
export default favouritesSlice.reducer;
