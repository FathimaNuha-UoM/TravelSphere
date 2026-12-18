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
import { spacing, typography } from '../theme';
import { useAppTheme } from '../theme/hooks';
import type { ThemeColors } from '../theme/colors';

type IconName = ComponentProps<typeof Feather>['name'];

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
      padding: spacing.xl,
      borderRadius: 22,
      backgroundColor: colors.card,
    },
    iconWrap: {
      width: 56,
      height: 56,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 28,
      backgroundColor: colors.primarySoft,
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
}

export function EmptyState({
  title,
  message,
  icon = 'map',
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  const { colors, styles } = useAppTheme(createStyles);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconWrap}>
        <Feather color={colors.primary} name={icon} size={26} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Button icon="plus" onPress={onAction} title={actionLabel} />
      ) : null}
    </View>
  );
}
