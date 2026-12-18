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
import { clearAuthError, loginUser } from '../state/authSlice';
import { useAppDispatch, useAppSelector } from '../state/hooks';
import { validateLogin } from '../validation';
import type { FieldErrors, LoginField } from '../validation';

interface LoginScreenProps {
  onRegister: () => void;
  registrationNotice?: string;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingVertical: spacing['2xl'],
    },
    keyboard: {
      flex: 1,
      justifyContent: 'center',
      gap: spacing['2xl'],
    },
    brand: {
      alignItems: 'center',
      gap: spacing.sm,
    },
    brandIcon: {
      width: 60,
      height: 60,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xs,
      borderRadius: 20,
      backgroundColor: colors.primary,
    },
    brandName: {
      color: colors.secondary,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1.8,
    },
    tagline: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
    },
    heading: {
      gap: spacing.sm,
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
    notice: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: 14,
      backgroundColor: colors.successSoft,
    },
    noticeText: {
      flex: 1,
      color: colors.success,
      fontSize: typography.fontSize.sm,
      lineHeight: typography.lineHeight.tight,
    },
    demoCredentials: {
      gap: spacing.xs,
      padding: spacing.md,
      borderRadius: 14,
      backgroundColor: colors.subtle,
    },
    demoLabel: {
      color: colors.primaryText,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.8,
    },
    demoText: {
      color: colors.secondary,
      fontSize: typography.fontSize.sm,
    },
    error: {
      color: colors.danger,
      fontSize: typography.fontSize.sm,
      lineHeight: typography.lineHeight.tight,
    },
    submit: {
      marginTop: spacing.sm,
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

export function LoginScreen({ onRegister, registrationNotice }: LoginScreenProps) {
  const { colors, styles } = useAppTheme(createStyles);
  const dispatch = useAppDispatch();
  const { error, isLoading } = useAppSelector((state) => state.auth);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<LoginField>>({});

  async function handleLogin() {
    const credentials = { username: username.trim(), password };
    const errors = validateLogin(credentials);
    setFieldErrors(errors);
    dispatch(clearAuthError());

    if (Object.keys(errors).length > 0) {
      return;
    }

    await dispatch(loginUser(credentials));
  }

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Feather color={colors.white} name="compass" size={25} />
          </View>
          <Text style={styles.brandName}>TRAVELSPHERE</Text>
          <Text style={styles.tagline}>Find your somewhere.</Text>
        </View>

        <View style={styles.heading}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to pick up where your travels left off.</Text>
        </View>

        <Card style={styles.form}>
          {registrationNotice ? (
            <View accessibilityRole="alert" style={styles.notice}>
              <Feather color={colors.success} name="info" size={18} />
              <Text style={styles.noticeText}>{registrationNotice}</Text>
            </View>
          ) : null}
          <View style={styles.demoCredentials}>
            <Text style={styles.demoLabel}>DEMO SIGN-IN</Text>
            <Text style={styles.demoText}>Username: emilys</Text>
            <Text style={styles.demoText}>Password: emilyspass</Text>
          </View>

          {error ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          ) : null}

          <Input
            autoCapitalize="none"
            autoComplete="username"
            error={fieldErrors.username}
            label="Username"
            leadingIcon="user"
            onChangeText={(value) => {
              setUsername(value);
              setFieldErrors((current) => ({ ...current, username: undefined }));
              dispatch(clearAuthError());
            }}
            placeholder="Your username"
            returnKeyType="next"
            textContentType="username"
            value={username}
          />
          <Input
            autoCapitalize="none"
            autoComplete="password"
            error={fieldErrors.password}
            label="Password"
            leadingIcon="lock"
            onChangeText={(value) => {
              setPassword(value);
              setFieldErrors((current) => ({ ...current, password: undefined }));
              dispatch(clearAuthError());
            }}
            onSubmitEditing={() => void handleLogin()}
            placeholder="Your password"
            returnKeyType="done"
            secureTextEntry={!passwordVisible}
            textContentType="password"
            trailingIcon={passwordVisible ? 'eye-off' : 'eye'}
            trailingIconLabel={passwordVisible ? 'Hide password' : 'Show password'}
            onTrailingIconPress={() => setPasswordVisible((visible) => !visible)}
            value={password}
          />
          <Button
            icon="arrow-right"
            loading={isLoading}
            onPress={() => void handleLogin()}
            style={styles.submit}
            title="Sign in"
          />
        </Card>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to TravelSphere?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRegister}
            style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
          >
            <Text style={styles.link}>Create an account</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
