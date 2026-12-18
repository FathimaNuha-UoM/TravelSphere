import {
  DefaultTheme,
  DarkTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { LoadingState, Screen } from '../components';
import { useAppDispatch, useAppSelector } from '../features/auth/state/hooks';
import { restoreSession } from '../features/auth/state/authSlice';
import {
  clearFavourites,
  hydrateFavourites,
} from '../features/favourites/state/favouritesSlice';
import { clearJournal, hydrateJournal } from '../features/journal/state/journalSlice';
import { hydrateTheme } from '../theme/themeSlice';
import { useThemeColors } from '../theme/hooks';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { status, user } = useAppSelector((state) => state.auth);
  const themeStatus = useAppSelector((state) => state.theme.status);
  const mode = useAppSelector((state) => state.theme.mode);
  const colors = useThemeColors();
  const userId = user?.id;
  const favourites = useAppSelector((state) => state.favourites);
  const journal = useAppSelector((state) => state.journal);

  useEffect(() => {
    void dispatch(restoreSession());
    void dispatch(hydrateTheme());
  }, [dispatch]);

  useEffect(() => {
    if (status === 'authenticated' && userId !== undefined) {
      void dispatch(hydrateFavourites(userId));
      void dispatch(hydrateJournal(userId));
    } else {
      dispatch(clearFavourites());
      dispatch(clearJournal());
    }
  }, [dispatch, status, userId]);

  if (status === 'restoring' || themeStatus === 'loading') {
    return (
      <Screen>
        <LoadingState message="Restoring your travel session..." />
      </Screen>
    );
  }

  const isAuthenticated = status === 'authenticated' && user !== null;
  const baseTheme: NavigationTheme = mode === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme: NavigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.secondary,
      border: colors.border,
      notification: colors.accent,
    },
  };

  if (
    isAuthenticated &&
    user &&
    (favourites.userId !== user.id ||
      favourites.status === 'loading' ||
      journal.userId !== user.id ||
      journal.status === 'loading')
  ) {
    return (
      <Screen>
        <LoadingState message="Restoring your favourites and journal..." />
      </Screen>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen component={MainTabNavigator} name="Application" />
        ) : (
          <Stack.Screen component={AuthNavigator} name="Authentication" />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
