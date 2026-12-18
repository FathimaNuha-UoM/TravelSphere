import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  SafeAreaView,
  type Edge,
} from 'react-native-safe-area-context';
import { spacing } from '../theme';
import { useAppTheme } from '../theme/hooks';
import type { ThemeColors } from '../theme/colors';

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xl,
      gap: spacing.xl,
    },
    fill: {
      flex: 1,
    },
  });
}

interface ScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollViewProps?: Omit<ScrollViewProps, 'children' | 'style' | 'contentContainerStyle'>;
}

export function Screen({
  children,
  scrollable = false,
  edges,
  style,
  contentContainerStyle,
  scrollViewProps,
}: ScreenProps) {
  const { styles } = useAppTheme(createStyles);

  return (
    <SafeAreaView edges={edges} style={[styles.screen, style]}>
      {scrollable ? (
        <ScrollView
          {...scrollViewProps}
          contentContainerStyle={[styles.content, contentContainerStyle]}
          keyboardShouldPersistTaps="handled"
          style={styles.scrollView}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill, contentContainerStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
