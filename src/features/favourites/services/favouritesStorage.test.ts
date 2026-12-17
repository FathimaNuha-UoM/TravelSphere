// Runtime validation coverage for favourites persistence and duplicate cleanup.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { readFavoriteCountries, writeFavoriteCountries } from './favouritesStorage';
import type { FavoriteCountry } from '../types';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));

const country: FavoriteCountry = {
  countryId: 'JPN',
  name: 'Japan',
  capital: 'Tokyo',
  region: 'Asia',
  flagUrl: null,
};

describe('favourites persistence', () => {
  beforeEach(() => {
    jest.mocked(AsyncStorage.getItem).mockReset();
    jest.mocked(AsyncStorage.setItem).mockReset();
  });

  it('deduplicates saved countries by their country ID', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue(
      JSON.stringify({
        version: 1,
        countries: [country, { ...country, name: 'Nippon' }],
      }),
    );

    const result = await readFavoriteCountries(24);

    expect(result).toHaveLength(1);
    expect(result[0].countryId).toBe('JPN');
    expect(result[0].name).toBe('Nippon');
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('@travelsphere/favourites/v1/24');
  });

  it('rejects malformed stored data instead of hiding corruption', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue('{invalid json');

    await expect(readFavoriteCountries(24)).rejects.toThrow('stored data is invalid');
  });

  it('surfaces storage write failures', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValue(new Error('disk full'));

    await expect(writeFavoriteCountries(24, [country])).rejects.toThrow('disk full');
  });
});
