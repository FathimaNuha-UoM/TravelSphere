import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { spacing, typography } from '../theme';
import { useAppTheme } from '../theme/hooks';
import type { ThemeColors } from '../theme/colors';

type IconName = ComponentProps<typeof Feather>['name'];

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  onTrailingIconPress?: () => void;
  trailingIconLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      gap: spacing.sm,
    },
    label: {
      color: colors.secondary,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.semibold,
    },
    inputWrapper: {
      minHeight: 54,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 16,
      backgroundColor: colors.card,
    },
    multilineWrapper: {
      alignItems: 'stretch',
      paddingVertical: spacing.sm,
    },
    inputError: {
      borderColor: colors.danger,
    },
    input: {
      flex: 1,
      minHeight: 52,
      paddingVertical: spacing.md,
      color: colors.secondary,
      fontSize: typography.fontSize.md,
    },
    multiline: {
      minHeight: 100,
      textAlignVertical: 'top',
    },
    trailingAction: {
      width: 48,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.65,
    },
    error: {
      color: colors.danger,
      fontSize: typography.fontSize.sm,
    },
  });
}

export function Input({
  label,
  error,
  leadingIcon,
  trailingIcon,
  onTrailingIconPress,
  trailingIconLabel,
  containerStyle,
  inputStyle,
  accessibilityLabel,
  ...textInputProps
}: InputProps) {
  const { colors, styles } = useAppTheme(createStyles);

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          textInputProps.multiline && styles.multilineWrapper,
          error && styles.inputError,
        ]}
      >
        {leadingIcon ? (
          <Feather color={colors.mutedText} name={leadingIcon} size={18} />
        ) : null}
        <TextInput
          {...textInputProps}
          accessibilityLabel={accessibilityLabel ?? label}
          placeholderTextColor={colors.mutedText}
          style={[styles.input, textInputProps.multiline && styles.multiline, inputStyle]}
        />
        {trailingIcon && onTrailingIconPress ? (
          <Pressable
            accessibilityLabel={trailingIconLabel}
            accessibilityRole="button"
            hitSlop={4}
            onPress={onTrailingIconPress}
            style={({ pressed }) => [styles.trailingAction, pressed && styles.pressed]}
          >
            <Feather color={colors.mutedText} name={trailingIcon} size={18} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
