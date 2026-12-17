// Runtime validation coverage for unavailable and partial country details.
import { hasCountryInformation } from './countryInformation';

describe('country detail availability', () => {
  it('treats missing or empty data as unavailable', () => {
    expect(hasCountryInformation(undefined)).toBe(false);
    expect(hasCountryInformation({})).toBe(false);
    expect(hasCountryInformation({ name: '  ', capital: '\t' })).toBe(false);
  });

  it('accepts partial real information, including numeric zero values', () => {
    expect(hasCountryInformation({ population: 0 })).toBe(true);
    expect(hasCountryInformation({ capital: 'Tokyo' })).toBe(true);
  });
});
