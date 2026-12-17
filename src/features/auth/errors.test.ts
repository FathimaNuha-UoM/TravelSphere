// Runtime validation coverage for authentication API errors.
import { getAuthErrorMessage } from './errors';

describe('authentication API errors', () => {
  it('displays the service message for invalid credentials', () => {
    expect(
      getAuthErrorMessage({
        status: 400,
        data: { message: 'Invalid username or password.' },
      }),
    ).toBe('Invalid username or password.');
  });

  it('explains connection failures and unreadable responses', () => {
    expect(getAuthErrorMessage({ status: 'FETCH_ERROR', error: 'Network request failed' }))
      .toContain('internet connection');
    expect(getAuthErrorMessage({ status: 'PARSING_ERROR', error: 'Unexpected token' }))
      .toContain('unreadable response');
  });

  it('uses a clear fallback when the error has no usable message', () => {
    expect(getAuthErrorMessage(null)).toBe('Something went wrong. Please try again.');
  });
});
