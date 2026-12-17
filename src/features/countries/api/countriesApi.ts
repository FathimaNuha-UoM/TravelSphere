import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { CountriesResponse, Country } from '../types';

export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://countries.dev' }),
  endpoints: (builder) => ({
    getCountries: builder.query<CountriesResponse, void>({
      query: () => ({
        url: '/countries',
        params: {
          fields: 'name,alpha3Code,capital,region,flags,population',
        },
      }),
    }),
    getCountryByCode: builder.query<Country, string>({
      query: (countryId) => ({
        url: `/alpha/${encodeURIComponent(countryId)}`,
        params: {
          fields:
            'name,alpha3Code,capital,region,subregion,population,area,currencies,languages,flags',
        },
      }),
    }),
  }),
});

export const { useGetCountriesQuery, useGetCountryByCodeQuery } = countriesApi;

export function getCountriesErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    if ('status' in error) {
      const { status } = error as { status: unknown };
      if (status === 'FETCH_ERROR') {
        return 'Could not connect to the country service. Check your internet connection and try again.';
      }
      if (status === 'PARSING_ERROR') {
        return 'The country service returned an unreadable response. Please try again.';
      }
      if (status === 429) {
        return 'The country service is temporarily busy. Please try again shortly.';
      }
      if (typeof status === 'number') {
        return `The country service returned an error (${status}). Please try again.`;
      }
    }

    if ('data' in error && typeof error.data === 'object' && error.data !== null) {
      const data = error.data as { error?: unknown; message?: unknown };
      if (typeof data.error === 'string') {
        return data.error;
      }
      if (typeof data.message === 'string') {
        return data.message;
      }
    }

    if ('error' in error && typeof error.error === 'string') {
      return error.error;
    }
  }

  return 'Could not load countries. Please try again.';
}
