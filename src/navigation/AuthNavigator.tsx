import { useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterScreen } from '../features/auth/screens/RegisterScreen';
import { useThemeColors } from '../theme/hooks';
import type { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  const colors = useThemeColors();
  const [registrationNotice, setRegistrationNotice] = useState<string>();

  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Login">
        {({ navigation }) => (
          <LoginScreen
            onRegister={() => {
              setRegistrationNotice(undefined);
              navigation.navigate('Register');
            }}
            registrationNotice={registrationNotice}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Register">
        {({ navigation }) => (
          <RegisterScreen
            onBackToLogin={() => {
              setRegistrationNotice(undefined);
              navigation.goBack();
            }}
            onRegistered={() => {
              setRegistrationNotice(
                'Registration was simulated successfully. DummyJSON does not save new accounts permanently. Sign in with an existing demo account.',
              );
              navigation.goBack();
            }}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
