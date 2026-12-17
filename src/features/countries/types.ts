export interface CountryFlags {
  png?: string | null;
  svg?: string | null;
}

export interface CountryCurrency {
  code?: string | null;
  name?: string | null;
  symbol?: string | null;
}

export interface CountryLanguage {
  name?: string | null;
  nativeName?: string | null;
}

export interface Country {
  name?: string | null;
  alpha3Code?: string | null;
  capital?: string | null;
  region?: string | null;
  subregion?: string | null;
  flags?: CountryFlags | null;
  population?: number | null;
  area?: number | null;
  currencies?: CountryCurrency[] | null;
  languages?: CountryLanguage[] | null;
}

export type CountriesResponse = Country[];
