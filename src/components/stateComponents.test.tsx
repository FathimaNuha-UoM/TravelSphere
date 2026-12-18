// Runtime validation coverage for shared loading, error, retry, and empty states.
import { fireEvent, render } from '@testing-library/react-native';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { LoadingState } from './LoadingState';

jest.mock('../theme/hooks', () => ({
  useAppTheme: () => ({
    colors: {
      primary: '#0D9488',
      onPrimary: '#FFFFFF',
      onSecondarySurface: '#FFFFFF',
      danger: '#B91C1C',
    },
    styles: {},
  }),
}));

jest.mock('@expo/vector-icons/Feather', () => ({
  __esModule: true,
  default: () => null,
}));

describe('shared UI states', () => {
  it('renders a loading message with a progress role', async () => {
    const { getByLabelText, getByText } = await render(
      <LoadingState message="Loading countries..." />,
    );

    expect(getByLabelText('Loading countries...')).toBeTruthy();
    expect(getByText('Loading countries...')).toBeTruthy();
  });

  it('shows an error and invokes its retry action', async () => {
    const onRetry = jest.fn();
    const { getByLabelText, getByText } = await render(
      <ErrorState
        actionLabel="Try again"
        message="Check your internet connection."
        onAction={onRetry}
        title="Countries unavailable"
      />,
    );

    expect(getByText('Countries unavailable')).toBeTruthy();
    expect(getByText('Check your internet connection.')).toBeTruthy();
    fireEvent.press(getByLabelText('Try again'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('shows an empty state and invokes its recovery action', async () => {
    const onExplore = jest.fn();
    const { getByLabelText, getByText } = await render(
      <EmptyState
        actionLabel="Clear filters"
        message="Try a different search."
        onAction={onExplore}
        title="No countries found"
      />,
    );

    expect(getByText('No countries found')).toBeTruthy();
    fireEvent.press(getByLabelText('Clear filters'));
    expect(onExplore).toHaveBeenCalledTimes(1);
  });
});
