// Runtime validation coverage for country search, region filtering, and sorting.
import { filterCountries } from './countryFilters';
import type { Country } from '../types';

const countries: Country[] = [
  { name: 'Japan', capital: 'Tokyo', region: 'Asia' },
  { name: 'Brazil', capital: 'Brasília', region: 'Americas' },
  { name: 'France', capital: 'Paris', region: 'Europe' },
];

describe('country discovery filters', () => {
  it('searches names and capitals without mutating the source list', () => {
    const filtered = filterCountries(countries, '  TOKYO ', 'All');

    expect(filtered.map((country) => country.name)).toEqual(['Japan']);
    expect(countries.map((country) => country.name)).toEqual(['Japan', 'Brazil', 'France']);
  });

  it('combines the search with the selected region and sorts alphabetically', () => {
    const filtered = filterCountries(
      [
        { name: 'Argentina', capital: 'Buenos Aires', region: 'Americas' },
        { name: 'Brazil', capital: 'Brasília', region: 'Americas' },
        { name: 'France', capital: 'Paris', region: 'Europe' },
      ],
      'a',
      'Americas',
    );

    expect(filtered.map((country) => country.name)).toEqual(['Argentina', 'Brazil']);
  });

  it('returns an empty list when no country matches', () => {
    expect(filterCountries(countries, 'Atlantis', 'All')).toEqual([]);
  });
});
