import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { spacing, typography } from '../theme';
import { useAppTheme } from '../theme/hooks';
import type { ThemeColors } from '../theme/colors';

type IconName = ComponentProps<typeof Feather>['name'];
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  title: string;
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    button: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
      borderRadius: 16,
    },
    primary: {
      backgroundColor: colors.primaryAction,
    },
    secondary: {
      backgroundColor: colors.secondarySurface,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.primaryAction,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    primaryText: {
      color: colors.onPrimary,
    },
    secondaryText: {
      color: colors.onSecondarySurface,
    },
    outlineText: {
      color: colors.primaryText,
    },
    ghostText: {
      color: colors.primaryText,
    },
    label: {
      fontSize: typography.fontSize.md,
      fontWeight: typography.fontWeight.semibold,
    },
    disabled: {
      opacity: 0.55,
    },
    pressed: {
      opacity: 0.82,
      transform: [{ scale: 0.985 }],
    },
  });
}

export function Button({
  title,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
  ...pressableProps
}: ButtonProps) {
  const { colors, styles } = useAppTheme(createStyles);
  const isDisabled = disabled || loading;
  const variantStyles = getVariantStyles(styles);
  const variantTextStyles = getVariantTextStyles(styles);
  const contentColor =
    variant === 'primary'
      ? colors.onPrimary
      : variant === 'secondary'
        ? colors.onSecondarySurface
        : colors.primaryText;

  return (
    <Pressable
      {...pressableProps}
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        variantStyles[variant],
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {icon ? <Feather color={contentColor} name={icon} size={18} /> : null}
          <Text style={[styles.label, variantTextStyles[variant], textStyle]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const getVariantStyles = (styles: ReturnType<typeof createStyles>) => ({
  primary: styles.primary,
  secondary: styles.secondary,
  outline: styles.outline,
  ghost: styles.ghost,
}) satisfies Record<ButtonVariant, ViewStyle>;

const getVariantTextStyles = (styles: ReturnType<typeof createStyles>) => ({
  primary: styles.primaryText,
  secondary: styles.secondaryText,
  outline: styles.outlineText,
  ghost: styles.ghostText,
}) satisfies Record<ButtonVariant, TextStyle>;
