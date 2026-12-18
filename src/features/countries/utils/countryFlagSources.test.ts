import { getCountryFlagSources } from './countryFlagSources';

describe('country flag sources', () => {
  it('tries the API PNG first and the API SVG if the PNG fails', () => {
    expect(
      getCountryFlagSources({
        png: 'https://flags.example/country.png',
        svg: 'https://flags.example/country.svg',
      }),
    ).toEqual([
      'https://flags.example/country.png',
      'https://flags.example/country.svg',
    ]);
  });

  it('ignores missing, duplicate, and non-HTTPS URLs', () => {
    expect(
      getCountryFlagSources({
        png: 'http://flags.example/country.png',
        svg: 'https://flags.example/country.svg',
      }),
    ).toEqual(['https://flags.example/country.svg']);
    expect(getCountryFlagSources(null)).toEqual([]);
  });

  it('uses a working Afghanistan image before the unavailable API image', () => {
    expect(
      getCountryFlagSources(
        {
          png: 'https://upload.wikimedia.org/afghanistan.png',
          svg: 'https://upload.wikimedia.org/afghanistan.svg',
        },
        'AFG',
      ),
    ).toEqual([
      'https://flagcdn.com/w320/af.png',
      'https://upload.wikimedia.org/afghanistan.png',
      'https://upload.wikimedia.org/afghanistan.svg',
    ]);
  });
});
