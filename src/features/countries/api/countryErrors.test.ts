// Runtime validation coverage for country API failures.
import { getCountriesErrorMessage } from './countryErrors';

describe('country API errors', () => {
  it('explains network failures and offers a retry direction', () => {
    expect(getCountriesErrorMessage({ status: 'FETCH_ERROR', error: 'Network request failed' }))
      .toContain('internet connection');
  });

  it('explains throttling and unreadable responses', () => {
    expect(getCountriesErrorMessage({ status: 429 })).toContain('temporarily busy');
    expect(getCountriesErrorMessage({ status: 'PARSING_ERROR' })).toContain('unreadable response');
  });

  it('preserves API credential errors and uses a safe unknown-error fallback', () => {
    expect(getCountriesErrorMessage({ status: 401, data: { message: 'Unauthorized' } })).toBe(
      'The country service returned an error (401). Please try again.',
    );
    expect(getCountriesErrorMessage(null)).toBe('Could not load countries. Please try again.');
  });
});
