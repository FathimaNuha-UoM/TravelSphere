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

  useEffect(() => {
    void dispatch(restoreSession());
  }, [dispatch]);

  if (status === 'restoring') {
    return (
      <Screen>
        <LoadingState message="Restoring your travel session..." />
      </Screen>
    );
  }

  const isAuthenticated = status === 'authenticated' && user !== null;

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
