// Runtime validation coverage for journal note and photo requirements.
import { validateJournalContent } from './validation';
import { JOURNAL_NOTE_LIMIT } from './types';

describe('travel journal content validation', () => {
  it('requires either a note or a photo', () => {
    expect(validateJournalContent('   ', false)).toBe(
      'Add a note or photo before saving your travel journal.',
    );
    expect(validateJournalContent('', true)).toBeNull();
  });

  it('accepts a note at the character limit and rejects an over-limit note', () => {
    expect(validateJournalContent('a'.repeat(JOURNAL_NOTE_LIMIT), false)).toBeNull();
    expect(validateJournalContent('a'.repeat(JOURNAL_NOTE_LIMIT + 1), false)).toBe(
      `Notes must be ${JOURNAL_NOTE_LIMIT} characters or fewer.`,
    );
  });
});
