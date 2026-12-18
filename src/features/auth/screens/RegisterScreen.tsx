import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, Card, Input, Screen } from '../../../components';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';
import { clearAuthError, registerUser } from '../state/authSlice';
import { useAppDispatch, useAppSelector } from '../state/hooks';
import { validateRegistration } from '../validation';
import type { FieldErrors, RegistrationField } from '../validation';
import type { RegistrationInput } from '../types';

interface RegisterScreenProps {
  onBackToLogin: () => void;
  onRegistered: () => void;
}

const initialValues: RegistrationInput = {
  fullName: '',
  username: '',
  email: '',
  password: '',
};

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingVertical: spacing.xl,
    },
    keyboard: {
      flex: 1,
      justifyContent: 'center',
      gap: spacing.xl,
    },
    header: {
      gap: spacing.sm,
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    brandIcon: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 15,
      backgroundColor: colors.primary,
    },
    brandName: {
      color: colors.secondary,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.4,
    },
    title: {
      color: colors.secondary,
      fontSize: typography.fontSize.title,
      fontWeight: typography.fontWeight.bold,
      lineHeight: typography.lineHeight.title,
    },
    subtitle: {
      color: colors.mutedText,
      fontSize: typography.fontSize.md,
      lineHeight: typography.lineHeight.normal,
    },
    form: {
      gap: spacing.lg,
    },
    error: {
      color: colors.danger,
      fontSize: typography.fontSize.sm,
      lineHeight: typography.lineHeight.tight,
    },
    disclaimer: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
      lineHeight: typography.lineHeight.tight,
    },
    submit: {
      marginTop: spacing.xs,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: spacing.xs,
    },
    footerText: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
    },
    linkButton: {
      minHeight: 48,
      justifyContent: 'center',
      paddingHorizontal: spacing.sm,
    },
    link: {
      color: colors.primaryText,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.bold,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}

export function RegisterScreen({ onBackToLogin, onRegistered }: RegisterScreenProps) {
  const { colors, styles } = useAppTheme(createStyles);
  const dispatch = useAppDispatch();
  const { error, isLoading } = useAppSelector((state) => state.auth);
  const [values, setValues] = useState(initialValues);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<RegistrationField>>({});

  function updateField<Field extends keyof RegistrationInput>(
    field: Field,
    value: RegistrationInput[Field],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    dispatch(clearAuthError());
  }

  async function handleRegister() {
    const errors = validateRegistration(values, confirmPassword);
    setFieldErrors(errors);
    dispatch(clearAuthError());

    if (Object.keys(errors).length > 0) {
      return;
    }

    const result = await dispatch(registerUser(values));
    if (registerUser.fulfilled.match(result)) {
      setValues(initialValues);
      setConfirmPassword('');
      onRegistered();
    }
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <View style={styles.header}>
          <View style={styles.brand}>
            <View style={styles.brandIcon}>
              <Feather color={colors.white} name="compass" size={22} />
            </View>
            <Text style={styles.brandName}>TRAVELSPHERE</Text>
          </View>
          <Text style={styles.title}>Start your journey</Text>
          <Text style={styles.subtitle}>Create your account and keep every trip close.</Text>
        </View>

        <Card style={styles.form}>
          {error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          ) : null}

          <Input
            autoCapitalize="words"
            autoComplete="name"
            error={fieldErrors.fullName}
            label="Full name"
            leadingIcon="user"
            onChangeText={(value) => updateField('fullName', value)}
            placeholder="e.g. Alex Morgan"
            textContentType="name"
            value={values.fullName}
          />
          <Input
            autoCapitalize="none"
            autoComplete="username"
            error={fieldErrors.username}
            label="Username"
            leadingIcon="at-sign"
            onChangeText={(value) => updateField('username', value)}
            placeholder="Choose a username"
            textContentType="username"
            value={values.username}
          />
          <Input
            autoCapitalize="none"
            autoComplete="email"
            error={fieldErrors.email}
            keyboardType="email-address"
            label="Email address"
            leadingIcon="mail"
            onChangeText={(value) => updateField('email', value)}
            placeholder="you@example.com"
            textContentType="emailAddress"
            value={values.email}
          />
          <Input
            autoCapitalize="none"
            autoComplete="new-password"
            error={fieldErrors.password}
            label="Password"
            leadingIcon="lock"
            onChangeText={(value) => updateField('password', value)}
            placeholder="At least 8 characters"
            secureTextEntry={!passwordVisible}
            textContentType="newPassword"
            trailingIcon={passwordVisible ? 'eye-off' : 'eye'}
            trailingIconLabel={passwordVisible ? 'Hide password' : 'Show password'}
            onTrailingIconPress={() => setPasswordVisible((visible) => !visible)}
            value={values.password}
          />
          <Input
            autoCapitalize="none"
            autoComplete="new-password"
            error={fieldErrors.confirmPassword}
            label="Confirm password"
            leadingIcon="lock"
            onChangeText={(value) => {
              setConfirmPassword(value);
              setFieldErrors((current) => ({ ...current, confirmPassword: undefined }));
              dispatch(clearAuthError());
            }}
            placeholder="Enter your password again"
            secureTextEntry={!confirmVisible}
            textContentType="newPassword"
            trailingIcon={confirmVisible ? 'eye-off' : 'eye'}
            trailingIconLabel={confirmVisible ? 'Hide password' : 'Show password'}
            onTrailingIconPress={() => setConfirmVisible((visible) => !visible)}
            value={confirmPassword}
          />
          <Text style={styles.disclaimer}>
            Demo only: DummyJSON simulates account creation. It does not create a permanent
            account, so sign in with an existing demo user after registering.
          </Text>
          <Button
            icon="user-plus"
            loading={isLoading}
            onPress={() => void handleRegister()}
            style={styles.submit}
            title="Create account"
          />
        </Card>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={onBackToLogin}
            style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
          >
            <Text style={styles.link}>Sign in</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
