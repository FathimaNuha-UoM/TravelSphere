import type { Country } from '../types';

function hasText(value: string | null | undefined): boolean {
  return Boolean(value?.trim());
}

export function hasCountryInformation(country: Country | undefined): boolean {
  return Boolean(
    country &&
      (hasText(country.name) ||
        hasText(country.alpha3Code) ||
        hasText(country.capital) ||
        hasText(country.region) ||
        hasText(country.subregion) ||
        country.population != null ||
        country.area != null ||
        hasText(country.flags?.png) ||
        hasText(country.flags?.svg) ||
        country.currencies?.some(
          (currency) =>
            hasText(currency.name) || hasText(currency.code) || hasText(currency.symbol),
        ) ||
        country.languages?.some(
          (language) => hasText(language.name) || hasText(language.nativeName),
        )),
  );
}
