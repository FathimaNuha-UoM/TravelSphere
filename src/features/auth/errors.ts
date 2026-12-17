export function getAuthErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    if ('status' in error) {
      const { status } = error as { status: unknown };
      if (status === 'FETCH_ERROR') {
        return 'Could not connect to the authentication service. Check your internet connection and try again.';
      }
      if (status === 'PARSING_ERROR') {
        return 'The authentication service returned an unreadable response. Please try again.';
      }
    }

    if ('data' in error && typeof error.data === 'object' && error.data !== null) {
      const data = error.data as { message?: unknown; error?: unknown };
      if (typeof data.message === 'string') {
        return data.message;
      }
      if (typeof data.error === 'string') {
        return data.error;
      }
    }

    if ('error' in error && typeof error.error === 'string') {
      return error.error;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}
