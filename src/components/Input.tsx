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
  type ViewStyle,
} from 'react-native';
import { colors, spacing, typography } from '../theme';

type IconName = ComponentProps<typeof Feather>['name'];

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  leadingIcon?: IconName;
  trailingIcon?: IconName;
  onTrailingIconPress?: () => void;
  trailingIconLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({
  label,
  error,
  leadingIcon,
  trailingIcon,
  onTrailingIconPress,
  trailingIconLabel,
  containerStyle,
  accessibilityLabel,
  ...textInputProps
}: InputProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, error && styles.inputError]}>
        {leadingIcon ? (
          <Feather color={colors.mutedText} name={leadingIcon} size={18} />
        ) : null}
        <TextInput
          {...textInputProps}
          accessibilityLabel={accessibilityLabel ?? label}
          placeholderTextColor={colors.mutedText}
          style={[styles.input, textInputProps.multiline && styles.multiline]}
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

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    color: colors.secondary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  inputWrapper: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.card,
  },
  inputError: {
    borderColor: colors.danger,
  },
  input: {
    flex: 1,
    minHeight: 50,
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
