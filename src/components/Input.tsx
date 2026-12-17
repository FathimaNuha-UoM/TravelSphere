import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import {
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
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({
  label,
  error,
  leadingIcon,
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
  error: {
    color: colors.danger,
    fontSize: typography.fontSize.sm,
  },
});
