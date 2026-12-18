import { fireEvent, render } from '@testing-library/react-native';
import { Alert } from 'react-native';
import type { JournalEntry } from '../types';
import { TravelJournalScreen } from './TravelJournalScreen';

const mockJournalEntry: JournalEntry = {
  userId: 32,
  countryId: 'JPN',
  note: 'Saved note',
  photoUri: null,
  updatedAt: 1_767_312_000_000,
};

const mockState = {
  auth: { user: { id: 32 } },
  journal: { status: 'ready', error: null, entries: [] as JournalEntry[] },
  favourites: { countries: [{ countryId: 'JPN' }] },
};

const mockDispatch = jest.fn();

const mockThemeColors = {
  primary: '#0D9488',
  primaryText: '#0F766E',
  primaryAction: '#0F766E',
  secondary: '#0F172A',
  accent: '#F59E0B',
  background: '#F8FAFC',
  card: '#FFFFFF',
  mutedText: '#64748B',
  border: '#E2E8F0',
  danger: '#B91C1C',
  success: '#15803D',
  white: '#FFFFFF',
  onPrimary: '#FFFFFF',
  secondarySurface: '#0F172A',
  onSecondarySurface: '#FFFFFF',
  subtle: '#F1F5F9',
  primarySoft: '#CCFBF1',
  dangerSoft: '#FEF2F2',
  successSoft: '#F0FDF4',
  shadow: '#0F172A',
};

jest.mock('../../auth/state/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: (state: typeof mockState) => unknown) => selector(mockState),
}));

jest.mock('../../../theme/hooks', () => ({
  useAppTheme: (createStyles: (colors: typeof mockThemeColors) => object) => ({
    colors: mockThemeColors,
    styles: createStyles(mockThemeColors),
  }),
}));

jest.mock('@expo/vector-icons/Feather', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../services/journalImagePicker', () => ({
  pickJournalPhoto: jest.fn(),
}));

jest.mock('../services/journalStorage', () => ({
  readJournalData: jest.fn(),
  writeJournalData: jest.fn(),
}));

describe('travel journal editor', () => {
  beforeEach(() => {
    mockDispatch.mockReset();
    mockState.journal.entries = [];
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('shows an accessible multiline note field as soon as the screen opens', async () => {
    const { getByLabelText, getByText, queryByText } = await render(
      <TravelJournalScreen
        navigation={{ goBack: jest.fn() } as never}
        route={{ params: { countryId: 'JPN' } } as never}
      />,
    );
    const noteInput = getByLabelText('Personal travel note');

    expect(noteInput.props.multiline).toBe(true);
    expect(noteInput.props.numberOfLines).toBe(6);
    expect(getByText('Your personal note')).toBeTruthy();
    expect(queryByText('Save Travel Journal')).toBeNull();
    expect(queryByText('Discard unsaved changes')).toBeNull();

    await fireEvent.changeText(noteInput, 'A quiet morning in Kyoto.');
    expect(getByLabelText('Personal travel note').props.value).toBe(
      'A quiet morning in Kyoto.',
    );
    expect(getByText('Save Travel Journal')).toBeTruthy();
    expect(getByText('Discard unsaved changes')).toBeTruthy();
  });

  it('shows saved state and a success snackbar after a successful save', async () => {
    mockDispatch.mockImplementation(() => ({
      unwrap: () => Promise.resolve({ entry: mockJournalEntry }),
    }));
    const { findByText, getByLabelText, queryByText } = await render(
      <TravelJournalScreen
        navigation={{ goBack: jest.fn() } as never}
        route={{ params: { countryId: 'JPN' } } as never}
      />,
    );

    await fireEvent.changeText(getByLabelText('Personal travel note'), 'A quiet morning in Kyoto.');
    await fireEvent.press(await findByText('Save Travel Journal'));

    expect(await findByText('Save Travel Journal')).toBeTruthy();
    expect(await findByText('Travel Journal saved')).toBeTruthy();
    expect(queryByText('Saved ✓')).toBeNull();
    expect(queryByText('Discard unsaved changes')).toBeNull();
    expect(await findByText(/Updated \d{2}\/\d{2}\/\d{4}/)).toBeTruthy();
  });

  it('keeps saved journals directly editable without redundant actions', async () => {
    mockState.journal.entries = [mockJournalEntry];
    const { getByLabelText, queryByText } = await render(
      <TravelJournalScreen
        navigation={{ goBack: jest.fn() } as never}
        route={{ params: { countryId: 'JPN' } } as never}
      />,
    );

    expect(getByLabelText('Save Travel Journal').props.accessibilityState.disabled).toBe(true);
    expect(getByLabelText('Personal travel note').props.editable).toBe(true);
    expect(queryByText('Edit Travel Journal')).toBeNull();
    expect(queryByText('Delete note')).toBeNull();
    expect(queryByText('Update Travel Journal')).toBeNull();
    expect(queryByText('Discard unsaved changes')).toBeNull();
  });

  it('shows the update action when a saved journal is edited directly', async () => {
    mockState.journal.entries = [mockJournalEntry];
    const { getByLabelText, getByText } = await render(
      <TravelJournalScreen
        navigation={{ goBack: jest.fn() } as never}
        route={{ params: { countryId: 'JPN' } } as never}
      />,
    );

    expect(getByLabelText('Personal travel note').props.editable).toBe(true);
    await fireEvent.changeText(getByLabelText('Personal travel note'), 'A changed note.');
    expect(getByText('Update Travel Journal')).toBeTruthy();
    expect(getByText('Discard unsaved changes')).toBeTruthy();
  });

  it('clears saved data and hides delete after deleting the journal', async () => {
    mockState.journal.entries = [mockJournalEntry];
    mockDispatch.mockImplementation(() => ({
      unwrap: () => Promise.resolve({ countryId: 'JPN' }),
    }));
    jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => {
      buttons?.find((button) => button.text === 'Delete')?.onPress?.();
    });
    const { findByText, getByLabelText, getByText, queryByText } = await render(
      <TravelJournalScreen
        navigation={{ goBack: jest.fn() } as never}
        route={{ params: { countryId: 'JPN' } } as never}
      />,
    );

    await fireEvent.press(getByText('Delete Travel Journal'));

    expect(await findByText('Travel Journal deleted')).toBeTruthy();
    expect(queryByText('Delete Travel Journal')).toBeNull();
    expect(getByLabelText('Personal travel note').props.value).toBe('');
  });

  it('asks before leaving when the note has unsaved changes', async () => {
    const goBack = jest.fn();
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const { getByLabelText, getByText } = await render(
      <TravelJournalScreen
        navigation={{ goBack } as never}
        route={{ params: { countryId: 'JPN' } } as never}
      />,
    );
    await fireEvent.changeText(getByLabelText('Personal travel note'), 'A draft note.');

    await fireEvent.press(getByText('Back to country'));

    expect(alertSpy).toHaveBeenCalledWith(
      'Discard unsaved changes?',
      expect.any(String),
      expect.arrayContaining([
        expect.objectContaining({ text: 'Cancel' }),
        expect.objectContaining({ text: 'Discard' }),
      ]),
    );
    expect(goBack).not.toHaveBeenCalled();
  });
});
