import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { spacing, typography } from '../theme';
import { useAppTheme } from '../theme/hooks';
import type { ThemeColors } from '../theme/colors';

interface LoadingStateProps {
  message?: string;
  style?: StyleProp<ViewStyle>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    container: {
      minHeight: 120,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.md,
      padding: spacing.xl,
    },
    message: {
      color: colors.mutedText,
      fontSize: typography.fontSize.md,
      lineHeight: typography.lineHeight.normal,
      textAlign: 'center',
    },
  });
}

export function LoadingState({
  message = 'Getting things ready for your next adventure...',
  style,
}: LoadingStateProps) {
  const { colors, styles } = useAppTheme(createStyles);

  return (
    <View
      accessibilityLabel={message}
      accessibilityRole="progressbar"
      style={[styles.container, style]}
    >
      <ActivityIndicator color={colors.primary} size="large" />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}
