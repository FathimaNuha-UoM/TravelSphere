import type { RootState } from '../../auth/state/store';

export const selectFavoriteCountries = (state: RootState) => state.favourites.countries;

export const selectFavoriteCount = (state: RootState) => state.favourites.countries.length;

export const selectIsCountryFavorite = (state: RootState, countryId: string) =>
  state.favourites.countries.some((country) => country.countryId === countryId);
