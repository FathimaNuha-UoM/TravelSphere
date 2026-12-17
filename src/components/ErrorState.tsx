import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Button } from './Button';
import { colors, spacing, typography } from '../theme';

type IconName = ComponentProps<typeof Feather>['name'];

interface ErrorStateProps {
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  actionLabel,
  onAction,
  icon = 'alert-triangle',
  style,
}: ErrorStateProps) {
  return (
    <View accessibilityRole="alert" style={[styles.container, style]}>
      <View style={styles.iconWrap}>
        <Feather color={colors.danger} name={icon} size={26} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Button
          icon="refresh-cw"
          onPress={onAction}
          title={actionLabel}
          variant="outline"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: 20,
    backgroundColor: colors.card,
  },
  iconWrap: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#FEF2F2',
  },
  title: {
    color: colors.secondary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  message: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
    textAlign: 'center',
  },
});
