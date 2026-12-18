import { toFavoriteCountry } from './countrySummary';

describe('favourite country summaries', () => {
  it('retains the API PNG and SVG URLs for resilient flag rendering', () => {
    expect(
      toFavoriteCountry({
        alpha3Code: 'AFG',
        name: 'Afghanistan',
        flags: {
          png: 'https://flags.example/afghanistan.png',
          svg: 'https://flags.example/afghanistan.svg',
        },
      }),
    ).toMatchObject({
      countryId: 'AFG',
      flagUrl: 'https://flags.example/afghanistan.png',
      flagSvgUrl: 'https://flags.example/afghanistan.svg',
    });
  });

  it('requires a country ID and preserves the code-based fallback source', () => {
    expect(toFavoriteCountry({ name: 'Unknown' })).toBeNull();
    expect(
      toFavoriteCountry(
        { name: 'Sample', flags: { svg: 'https://flags.example/sample.svg' } },
        'SAM',
      ),
    ).toMatchObject({ countryId: 'SAM', flagSvgUrl: 'https://flags.example/sample.svg' });
  });
});
