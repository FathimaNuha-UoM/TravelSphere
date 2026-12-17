import { JOURNAL_NOTE_LIMIT } from './types';

export function validateJournalContent(note: string, hasPhoto: boolean): string | null {
  const trimmedNote = note.trim();
  if (trimmedNote.length > JOURNAL_NOTE_LIMIT) {
    return `Notes must be ${JOURNAL_NOTE_LIMIT} characters or fewer.`;
  }
  if (!trimmedNote && !hasPhoto) {
    return 'Add a note or photo before saving your travel journal.';
  }
  return null;
}
