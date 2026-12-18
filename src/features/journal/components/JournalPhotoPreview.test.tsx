// Runtime validation coverage for missing saved-photo rendering.
import { act, render } from '@testing-library/react-native';
import { JournalPhotoPreview } from './JournalPhotoPreview';

jest.mock('../../../theme/hooks', () => ({
  useAppTheme: () => ({
    colors: { mutedText: '#64748B' },
    styles: {},
  }),
}));

jest.mock('@expo/vector-icons/Feather', () => ({
  __esModule: true,
  default: () => null,
}));

describe('journal photo preview', () => {
  it('shows a graceful fallback when the saved photo cannot be loaded', async () => {
    const { getByLabelText, getByText } = await render(
      <JournalPhotoPreview uri="file:///missing/photo.jpg" />,
    );

    const image = getByLabelText('Saved travel journal photo');
    const onError = image.props.onError as (() => void) | undefined;
    expect(onError).toEqual(expect.any(Function));
    await act(async () => onError?.());

    expect(getByText('This saved photo is unavailable on this device.')).toBeTruthy();
  });
});
