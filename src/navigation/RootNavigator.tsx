import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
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
import { colors } from '../theme';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.card,
    text: colors.secondary,
    border: colors.border,
    notification: colors.accent,
  },
};

export function RootNavigator() {
  const dispatch = useAppDispatch();
  const { status, user } = useAppSelector((state) => state.auth);
  const userId = user?.id;
  const favourites = useAppSelector((state) => state.favourites);
  const journal = useAppSelector((state) => state.journal);

  useEffect(() => {
    void dispatch(restoreSession());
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

  if (status === 'restoring') {
    return (
      <Screen>
        <LoadingState message="Restoring your travel session..." />
      </Screen>
    );
  }

  const isAuthenticated = status === 'authenticated' && user !== null;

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
