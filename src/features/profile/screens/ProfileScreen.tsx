import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { logoutUser } from '../../auth/state/authSlice';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';
import { saveThemePreference } from '../../../theme/themeSlice';

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingBottom: spacing['2xl'],
    },
    heading: {
      gap: spacing.xs,
    },
    eyebrow: {
      color: colors.primaryText,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 1,
    },
    title: {
      color: colors.secondary,
      fontSize: typography.fontSize.title,
      fontWeight: typography.fontWeight.bold,
    },
    subtitle: {
      color: colors.mutedText,
      fontSize: typography.fontSize.md,
      lineHeight: typography.lineHeight.normal,
    },
    profileCard: {
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.xl,
    },
    avatar: {
      width: 76,
      height: 76,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 28,
      backgroundColor: colors.primarySoft,
    },
    name: {
      color: colors.secondary,
      fontSize: typography.fontSize.lg,
      fontWeight: typography.fontWeight.bold,
      textAlign: 'center',
    },
    username: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
      marginTop: -spacing.sm,
    },
    infoRow: {
      width: '100%',
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      borderRadius: 14,
      backgroundColor: colors.subtle,
    },
    infoText: {
      flex: 1,
      color: colors.secondary,
      fontSize: typography.fontSize.md,
    },
    preferencesCard: {
      gap: spacing.md,
    },
    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    sectionTitle: {
      color: colors.secondary,
      fontSize: typography.fontSize.md,
      fontWeight: typography.fontWeight.bold,
    },
    themeToggle: {
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.sm,
      borderRadius: 16,
      backgroundColor: colors.subtle,
    },
    themeTogglePressed: {
      opacity: 0.8,
      transform: [{ scale: 0.99 }],
    },
    themeIcon: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      backgroundColor: colors.primarySoft,
    },
    themeCopy: {
      flex: 1,
      gap: spacing.xs,
    },
    themeLabel: {
      color: colors.secondary,
      fontSize: typography.fontSize.md,
      fontWeight: typography.fontWeight.semibold,
    },
    themeHint: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
      lineHeight: typography.lineHeight.tight,
    },
    themeSwitch: {
      width: 48,
      height: 28,
      justifyContent: 'center',
      padding: 3,
      borderRadius: 16,
      backgroundColor: colors.border,
    },
    themeSwitchOn: {
      backgroundColor: colors.primaryAction,
    },
    themeSwitchThumb: {
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: colors.card,
    },
    themeSwitchThumbOn: {
      alignSelf: 'flex-end',
    },
    error: {
      color: colors.danger,
      fontSize: typography.fontSize.sm,
      lineHeight: typography.lineHeight.normal,
      textAlign: 'center',
    },
  });
}

export function ProfileScreen() {
  const { colors, styles } = useAppTheme(createStyles);
  const dispatch = useAppDispatch();
  const { user, error, isLoading } = useAppSelector((state) => state.auth);
  const { mode, status: themeStatus, error: themeError } = useAppSelector(
    (state) => state.theme,
  );
  const isDark = mode === 'dark';

  if (!user) {
    return (
      <Screen>
        <Text style={styles.error}>Your profile is not available.</Text>
      </Screen>
    );
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username;
  const nextMode = isDark ? 'light' : 'dark';

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>Your TravelSphere account and preferences.</Text>
      </View>

      <Card style={styles.profileCard}>
        <View style={styles.avatar}>
          <Feather color={colors.primary} name="user" size={30} />
        </View>
        <Text style={styles.name}>{fullName}</Text>
        <Text style={styles.username}>@{user.username}</Text>
        <View style={styles.infoRow}>
          <Feather color={colors.mutedText} name="mail" size={18} />
          <Text selectable style={styles.infoText}>
            {user.email}
          </Text>
        </View>
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Button
          icon="log-out"
          loading={isLoading}
          onPress={() => void dispatch(logoutUser())}
          style={{ width: '100%' }}
          textStyle={{ color: colors.danger }}
          title="Log out"
          variant="ghost"
        />
      </Card>

      <Card style={styles.preferencesCard}>
        <View style={styles.sectionHeading}>
          <Feather color={colors.primary} name="sliders" size={19} />
          <Text style={styles.sectionTitle}>Preferences</Text>
        </View>
        <Pressable
          accessibilityLabel={`Switch to ${nextMode} mode`}
          accessibilityRole="switch"
          accessibilityState={{ checked: isDark, disabled: themeStatus === 'saving' }}
          disabled={themeStatus === 'saving'}
          onPress={() => void dispatch(saveThemePreference(nextMode))}
          style={({ pressed }) => [
            styles.themeToggle,
            pressed && styles.themeTogglePressed,
          ]}
        >
          <View style={styles.themeIcon}>
            <Feather color={colors.primary} name={isDark ? 'moon' : 'sun'} size={20} />
          </View>
          <View style={styles.themeCopy}>
            <Text style={styles.themeLabel}>{isDark ? 'Dark mode' : 'Light mode'}</Text>
            <Text style={styles.themeHint}>Your appearance preference is saved on this device.</Text>
          </View>
          <View style={[styles.themeSwitch, isDark && styles.themeSwitchOn]}>
            <View style={[styles.themeSwitchThumb, isDark && styles.themeSwitchThumbOn]} />
          </View>
        </Pressable>
        {themeError ? (
          <>
            <Text accessibilityRole="alert" style={styles.error}>
              Theme settings are unavailable: {themeError}
            </Text>
            <Button
              disabled={themeStatus === 'saving'}
              icon="refresh-cw"
              onPress={() => void dispatch(saveThemePreference(mode))}
              title="Retry saving preference"
              variant="outline"
            />
          </>
        ) : null}
      </Card>
    </Screen>
  );
}
