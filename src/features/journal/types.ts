export const JOURNAL_NOTE_LIMIT = 500;

export interface JournalEntry {
  userId: number;
  countryId: string;
  note: string;
  photoUri: string | null;
  updatedAt: number;
}

export interface JournalStorageData {
  entries: JournalEntry[];
  pendingPhotoDeletes: string[];
}
