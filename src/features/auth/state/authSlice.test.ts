// Runtime validation coverage for authentication errors, restoration, and logout state.
import authReducer, { loginUser, logoutUser, restoreSession } from './authSlice';
import type { AuthUser, LoginCredentials } from '../types';

jest.mock('../api/authApi', () => ({
  authApi: { endpoints: {} },
}));

const credentials: LoginCredentials = { username: 'emilys', password: 'emilyspass' };
const user: AuthUser = {
  id: 1,
  username: 'emilys',
  email: 'emily@example.com',
  firstName: 'Emily',
  lastName: 'Johnson',
};

describe('authentication state', () => {
  it('keeps invalid-credential errors visible to the login screen', () => {
    const anonymousState = authReducer(
      undefined,
      restoreSession.fulfilled(null, 'restore-request', undefined),
    );
    const loadingState = authReducer(
      anonymousState,
      loginUser.pending('login-request', credentials),
    );
    const failedState = authReducer(
      loadingState,
      loginUser.rejected(
        new Error('Rejected'),
        'login-request',
        credentials,
        'Invalid username or password.',
      ),
    );

    expect(failedState.status).toBe('anonymous');
    expect(failedState.isLoading).toBe(false);
    expect(failedState.error).toBe('Invalid username or password.');
  });

  it('restores an authenticated user and clears state on logout', () => {
    const restoredState = authReducer(
      undefined,
      restoreSession.fulfilled(user, 'restore-request', undefined),
    );
    const loggedOutState = authReducer(
      restoredState,
      logoutUser.fulfilled(undefined, 'logout-request', undefined),
    );

    expect(restoredState.status).toBe('authenticated');
    expect(restoredState.user).toEqual(user);
    expect(loggedOutState.status).toBe('anonymous');
    expect(loggedOutState.user).toBeNull();
  });
});
