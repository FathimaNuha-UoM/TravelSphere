import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { CountriesResponse, Country } from '../types';

export { getCountriesErrorMessage } from './countryErrors';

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
