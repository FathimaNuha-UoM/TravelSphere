import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingState, Screen } from './src/components';
import { LoginScreen } from './src/features/auth/screens/LoginScreen';
import { RegisterScreen } from './src/features/auth/screens/RegisterScreen';
import { WelcomeScreen } from './src/features/auth/screens/WelcomeScreen';
import { restoreSession } from './src/features/auth/state/authSlice';
import { useAppDispatch, useAppSelector } from './src/features/auth/state/hooks';
import { store } from './src/features/auth/state/store';

type AuthScreen = 'login' | 'register';

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <AuthFlow />
      </SafeAreaProvider>
    </Provider>
  );
}

function AuthFlow() {
  const dispatch = useAppDispatch();
  const { status, user } = useAppSelector((state) => state.auth);
  const [screen, setScreen] = useState<AuthScreen>('login');
  const [registrationNotice, setRegistrationNotice] = useState<string>();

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

  if (status === 'authenticated' && user) {
    return <WelcomeScreen user={user} />;
  }

  if (screen === 'register') {
    return (
      <RegisterScreen
        onBackToLogin={() => {
          setRegistrationNotice(undefined);
          setScreen('login');
        }}
        onRegistered={() => {
          setRegistrationNotice(
            'Registration was simulated successfully. DummyJSON does not save new accounts permanently. Sign in with an existing demo account.',
          );
          setScreen('login');
        }}
      />
    );
  }

  return (
    <LoginScreen
      onRegister={() => {
        setRegistrationNotice(undefined);
        setScreen('register');
      }}
      registrationNotice={registrationNotice}
    />
  );
}
