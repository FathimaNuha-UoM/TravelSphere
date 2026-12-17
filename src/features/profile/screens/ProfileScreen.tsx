import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { logoutUser } from '../../auth/state/authSlice';
import { colors, spacing, typography } from '../../../theme';

export function ProfileScreen() {
  const dispatch = useAppDispatch();
  const { user, error, isLoading } = useAppSelector((state) => state.auth);

  if (!user) {
    return (
      <Screen>
        <Text style={styles.body}>Your profile is not available.</Text>
      </Screen>
    );
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username;

  return (
    <Screen contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>Your TravelSphere account</Text>
      </View>

      <Card style={styles.card}>
        <View style={styles.avatar}>
          <Feather color={colors.primary} name="user" size={27} />
        </View>
        <Text style={styles.name}>{fullName}</Text>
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
  heading: {
    gap: spacing.xs,
  },
  title: {
    color: colors.secondary,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  subtitle: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
  },
  card: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing['2xl'],
  },
  avatar: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#CCFBF1',
  },
  name: {
    color: colors.secondary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  infoRow: {
    width: '100%',
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  infoText: {
    flex: 1,
    color: colors.secondary,
    fontSize: typography.fontSize.md,
  },
  error: {
    color: colors.danger,
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
  },
  logout: {
    width: '100%',
  },
  body: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
  },
});
