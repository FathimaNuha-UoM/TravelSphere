import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components';
import { colors, spacing, typography } from '../../../theme';
import { logoutUser } from '../state/authSlice';
import { useAppDispatch, useAppSelector } from '../state/hooks';
import type { AuthUser } from '../types';

interface WelcomeScreenProps {
  user: AuthUser;
}

export function WelcomeScreen({ user }: WelcomeScreenProps) {
  const dispatch = useAppDispatch();
  const { error, isLoading } = useAppSelector((state) => state.auth);
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username;

  return (
    <Screen contentContainerStyle={styles.content}>
      <View style={styles.brand}>
        <View style={styles.brandIcon}>
          <Feather color={colors.white} name="compass" size={25} />
        </View>
        <Text style={styles.brandName}>TRAVELSPHERE</Text>
      </View>

      <Card style={styles.welcomeCard}>
        <View style={styles.avatar}>
          <Feather color={colors.primary} name="map" size={28} />
        </View>
        <Text style={styles.eyebrow}>YOU’RE SIGNED IN</Text>
        <Text style={styles.title}>Welcome, {fullName}!</Text>
        <Text style={styles.subtitle}>
          Your next great story is waiting. Start exploring countries and save the places
          you’d love to visit.
        </Text>
        <View style={styles.userInfo}>
          <Feather color={colors.mutedText} name="user" size={18} />
          <Text style={styles.userText}>@{user.username}</Text>
        </View>
        <View style={styles.userInfo}>
          <Feather color={colors.mutedText} name="mail" size={18} />
          <Text style={styles.userText}>{user.email}</Text>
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
          style={styles.logout}
          title="Log out"
          variant="outline"
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  brandIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.primary,
  },
  brandName: {
    color: colors.secondary,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 1.5,
  },
  welcomeCard: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing['2xl'],
  },
  avatar: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: '#CCFBF1',
  },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 1,
  },
  title: {
    color: colors.secondary,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
    textAlign: 'center',
  },
  userInfo: {
    width: '100%',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  userText: {
    flex: 1,
    color: colors.secondary,
    fontSize: typography.fontSize.sm,
  },
  error: {
    color: colors.danger,
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.tight,
    textAlign: 'center',
  },
  logout: {
    width: '100%',
  },
});
