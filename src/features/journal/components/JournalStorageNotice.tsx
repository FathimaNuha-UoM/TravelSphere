import { ErrorState } from '../../../components';
import type { JournalStatus } from '../state/journalSlice';

interface JournalStorageNoticeProps {
  error: string;
  status: JournalStatus;
  onRetry: () => void;
}

export function JournalStorageNotice({
  error,
  status,
  onRetry,
}: JournalStorageNoticeProps) {
  const isLoadError = status === 'error';

  return (
    <ErrorState
      actionLabel={isLoadError ? 'Retry loading' : 'Retry saving'}
      message={error}
      onAction={onRetry}
      title={isLoadError ? 'Could not load your journal' : 'Could not save your journal'}
    />
  );
}
