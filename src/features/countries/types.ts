export interface CountryFlags {
  png?: string | null;
  svg?: string | null;
}

export interface Country {
  name?: string | null;
  alpha3Code?: string | null;
  capital?: string | null;
  region?: string | null;
  flags?: CountryFlags | null;
  population?: number | null;
}

export type CountriesResponse = Country[];
