import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { authApi } from '../api/authApi';
import {
  clearAuthTokens,
  readAuthTokens,
  saveAuthTokens,
} from '../services/tokenStorage';
import type {
  AuthTokens,
  AuthUser,
  CreateUserRequest,
  LoginCredentials,
  RegistrationInput,
} from '../types';

interface AuthState {
  user: AuthUser | null;
  status: 'restoring' | 'anonymous' | 'authenticated';
  isLoading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  status: 'restoring',
  isLoading: true,
  error: null,
};

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const apiError = error as FetchBaseQueryError;
    if ('data' in apiError && typeof apiError.data === 'object' && apiError.data !== null) {
      const data = apiError.data as { message?: unknown; error?: unknown };
      if (typeof data.message === 'string') {
        return data.message;
      }
      if (typeof data.error === 'string') {
        return data.error;
      }
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

function isUnauthorized(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    (error as { status: unknown }).status === 401
  );
}

function toCreateUserRequest(input: RegistrationInput): CreateUserRequest {
  const [firstName, ...lastNameParts] = input.fullName.trim().split(/\s+/);
  return {
    firstName,
    lastName: lastNameParts.join(' '),
    username: input.username.trim(),
    email: input.email.trim(),
    password: input.password,
  };
}

export const restoreSession = createAsyncThunk<
  AuthUser | null,
  void,
  { rejectValue: string }
>('auth/restoreSession', async (_, { dispatch, rejectWithValue }) => {
  try {
    const tokens = await readAuthTokens();
    if (!tokens) {
      return null;
    }

    return await dispatch(
      authApi.endpoints.getCurrentUser.initiate(undefined, { subscribe: false }),
    ).unwrap();
  } catch (error) {
    if (isUnauthorized(error)) {
      await clearAuthTokens();
    }
    return rejectWithValue(getErrorMessage(error));
  }
});

export const loginUser = createAsyncThunk<
  AuthUser,
  LoginCredentials,
  { rejectValue: string }
>('auth/login', async (credentials, { dispatch, rejectWithValue }) => {
  try {
    const response = await dispatch(
      authApi.endpoints.login.initiate(credentials, { track: false }),
    ).unwrap();
    const { accessToken, refreshToken, ...user } = response;
    const tokens: AuthTokens = { accessToken, refreshToken };
    await saveAuthTokens(tokens);
    return user;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const registerUser = createAsyncThunk<
  AuthUser,
  RegistrationInput,
  { rejectValue: string }
>('auth/register', async (input, { dispatch, rejectWithValue }) => {
  try {
    return await dispatch(
      authApi.endpoints.register.initiate(toCreateUserRequest(input), { track: false }),
    ).unwrap();
  } catch (error) {
    return rejectWithValue(getErrorMessage(error));
  }
});

export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await clearAuthTokens();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.status = action.payload ? 'authenticated' : 'anonymous';
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.isLoading = false;
        state.status = 'anonymous';
        state.user = null;
        state.error = action.payload ?? action.error.message ?? 'Could not restore your session.';
      })
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.status = 'authenticated';
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? action.error.message ?? 'Unable to sign in.';
      })
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? action.error.message ?? 'Unable to create your account.';
      })
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.status = 'anonymous';
        state.user = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.status = 'anonymous';
        state.user = null;
        state.error = action.payload ?? action.error.message ?? 'Unable to clear the saved session.';
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
