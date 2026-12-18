import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../api/authApi';
import { countriesApi } from '../../countries/api/countriesApi';
import favouritesReducer from '../../favourites/state/favouritesSlice';
import journalReducer from '../../journal/state/journalSlice';
import themeReducer from '../../../theme/themeSlice';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    favourites: favouritesReducer,
    journal: journalReducer,
    theme: themeReducer,
    [authApi.reducerPath]: authApi.reducer,
    [countriesApi.reducerPath]: countriesApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(authApi.middleware, countriesApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
