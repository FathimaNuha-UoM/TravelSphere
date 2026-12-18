import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import reducer, { hydrateTheme, saveThemePreference } from './themeSlice';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
  },
}));

describe('theme preference persistence', () => {
  beforeEach(() => {
    jest.mocked(AsyncStorage.getItem).mockReset();
    jest.mocked(AsyncStorage.setItem).mockReset();
  });

  it('restores a saved dark theme from AsyncStorage', async () => {
    jest.mocked(AsyncStorage.getItem).mockResolvedValue('dark');
    const store = configureStore({ reducer });

    await store.dispatch(hydrateTheme());

    expect(store.getState()).toMatchObject({ mode: 'dark', status: 'ready' });
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('@travelsphere/theme/v1');
  });

  it('persists and activates the selected theme', async () => {
    jest.mocked(AsyncStorage.setItem).mockResolvedValue();
    const store = configureStore({ reducer });

    await store.dispatch(saveThemePreference('dark'));

    expect(store.getState()).toMatchObject({ mode: 'dark', status: 'ready' });
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@travelsphere/theme/v1', 'dark');
  });

  it('surfaces storage failures without reverting the active selection', async () => {
    jest.mocked(AsyncStorage.setItem).mockRejectedValue(new Error('disk full'));
    const store = configureStore({ reducer });

    await store.dispatch(saveThemePreference('dark'));

    expect(store.getState()).toMatchObject({
      mode: 'dark',
      status: 'error',
      error: 'disk full',
    });
  });
});
