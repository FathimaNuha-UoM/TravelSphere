import type { Country } from '../../countries/types';
import type { FavoriteCountry } from '../types';

export function toFavoriteCountry(
  country: Country,
  fallbackCountryId?: string,
): FavoriteCountry | null {
  const countryId = country.alpha3Code?.trim() || fallbackCountryId?.trim();
  if (!countryId) {
    return null;
  }

  return {
    countryId,
    name: country.name?.trim() || null,
    capital: country.capital?.trim() || null,
    region: country.region?.trim() || null,
    flagUrl: country.flags?.png?.trim() || country.flags?.svg?.trim() || null,
    flagSvgUrl: country.flags?.svg?.trim() || null,
  };
}
