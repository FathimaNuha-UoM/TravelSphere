import type { Country } from '../types';

export type RegionFilter = 'All' | 'Asia' | 'Europe' | 'Africa' | 'Americas' | 'Oceania';

export const regionFilters: RegionFilter[] = [
  'All',
  'Asia',
  'Europe',
  'Africa',
  'Americas',
  'Oceania',
];

export function filterCountries(
  countries: readonly Country[],
  search: string,
  selectedRegion: RegionFilter,
): Country[] {
  const normalizedSearch = search.trim().toLocaleLowerCase();

  return [...countries]
    .sort((left, right) =>
      (left.name ?? '').localeCompare(right.name ?? '', undefined, {
        sensitivity: 'base',
      }),
    )
    .filter((country) => {
      const matchesRegion = selectedRegion === 'All' || country.region === selectedRegion;
      const searchableText = `${country.name ?? ''} ${country.capital ?? ''}`.toLocaleLowerCase();
      return matchesRegion && searchableText.includes(normalizedSearch);
    });
}
