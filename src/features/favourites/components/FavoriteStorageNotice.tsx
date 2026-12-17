import { ErrorState } from '../../../components';
import type { LoadStatus } from '../state/favouritesSlice';

interface FavoriteStorageNoticeProps {
  error: string;
  status: LoadStatus;
  onRetry: () => void;
}

export function FavoriteStorageNotice({
  error,
  status,
  onRetry,
}: FavoriteStorageNoticeProps) {
  return (
    <ErrorState
      actionLabel={status === 'error' ? 'Retry loading' : 'Retry saving'}
      message={error}
      onAction={onRetry}
      title={status === 'error' ? 'Could not load favourites' : 'Could not save favourites'}
    />
  );
}
