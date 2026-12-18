import type { CountryFlags } from '../types';

export function getCountryFlagSources(
  flags: CountryFlags | null | undefined,
  countryCode?: string | null,
): string[] {
  const afghanistanFlag =
    countryCode?.trim().toUpperCase() === 'AFG'
      ? 'https://flagcdn.com/w320/af.png'
      : undefined;

  return [...new Set(
    [afghanistanFlag, flags?.png, flags?.svg].filter(
      (url): url is string => typeof url === 'string' && url.startsWith('https://'),
    ),
  )];
}
