import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  AuthUser,
  CreateUserRequest,
  LoginCredentials,
  LoginResponse,
  RegistrationResponse,
} from '../types';
import { readAuthTokens } from '../services/tokenStorage';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://dummyjson.com',
    prepareHeaders: async (headers, { endpoint }) => {
      if (endpoint === 'getCurrentUser') {
        const tokens = await readAuthTokens();
        if (tokens) {
          headers.set('Authorization', `Bearer ${tokens.accessToken}`);
        }
      }

      return headers;
    },
  }),
  endpoints: (builder) => ({
    login: builder.mutation<LoginResponse, LoginCredentials>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: { ...credentials, expiresInMins: 30 },
      }),
    }),
    getCurrentUser: builder.query<AuthUser, void>({
      query: () => '/auth/me',
    }),
    register: builder.mutation<AuthUser, CreateUserRequest>({
      query: (user) => ({
        url: '/users/add',
        method: 'POST',
        body: user,
      }),
      transformResponse: ({
        id,
        username,
        email,
        firstName,
        lastName,
        image,
      }: RegistrationResponse): AuthUser => ({
        id,
        username,
        email,
        firstName,
        lastName,
        image,
      }),
    }),
  }),
});
