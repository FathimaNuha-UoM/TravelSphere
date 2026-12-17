// Runtime validation coverage for favourite add, remove, and duplicate handling.
import {
  hydrateFavourites,
  toggleCountry,
  default as favouritesReducer,
} from './favouritesSlice';
import type { FavoriteCountry } from '../types';

jest.mock('../services/favouritesStorage', () => ({
  readFavoriteCountries: jest.fn(),
  writeFavoriteCountries: jest.fn().mockResolvedValue(undefined),
}));

const userId = 24;
const country: FavoriteCountry = {
  countryId: 'JPN',
  name: 'Japan',
  capital: 'Tokyo',
  region: 'Asia',
  flagUrl: null,
};

function prepareFavourites(countries: FavoriteCountry[] = []): ReturnType<typeof favouritesReducer> {
  const requestId = 'favourites-test';
  const loading = favouritesReducer(undefined, hydrateFavourites.pending(requestId, userId));
  return favouritesReducer(
    loading,
    hydrateFavourites.fulfilled(countries, requestId, userId),
  );
}

describe('favourite country state', () => {
  it('adds and removes a favourite by its unique country ID', () => {
    let state = prepareFavourites();
    state = favouritesReducer(state, toggleCountry({ userId, country }));
    expect(state.countries).toEqual([country]);

    state = favouritesReducer(state, toggleCountry({ userId, country }));
    expect(state.countries).toEqual([]);
  });

  it('removes all pre-existing duplicates when a favourite is toggled off', () => {
    let state = prepareFavourites([country, { ...country, name: 'Nippon' }]);
    state = favouritesReducer(state, toggleCountry({ userId, country }));
    expect(state.countries).toEqual([]);
  });

  it('ignores changes until the authenticated user’s favourites are ready', () => {
    const state = favouritesReducer(undefined, toggleCountry({ userId, country }));
    expect(state.countries).toEqual([]);
  });
});
