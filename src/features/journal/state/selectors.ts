import type { RootState } from '../../auth/state/store';

export const selectJournalEntries = (state: RootState) => state.journal.entries;

export const selectJournalEntryByCountryId = (state: RootState, countryId: string) =>
  state.journal.entries.find((entry) => entry.countryId === countryId);

export const selectHasJournalForCountry = (state: RootState, countryId: string) =>
  state.journal.entries.some((entry) => entry.countryId === countryId);
