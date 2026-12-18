import { useMemo } from 'react';
import {
  StyleSheet,
  type ImageStyle,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useAppSelector } from '../features/auth/state/hooks';
import { darkColors, lightColors, type ThemeColors } from './colors';

type ThemedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

export function useThemeColors(): ThemeColors {
  const mode = useAppSelector((state) => state.theme.mode);
  return mode === 'dark' ? darkColors : lightColors;
}

export function useAppTheme<T extends ThemedStyles>(
  createStyles: (colors: ThemeColors) => T,
) {
  const colors = useThemeColors();
  const styles = useMemo(
    () => StyleSheet.create(createStyles(colors)),
    [colors, createStyles],
  );

  return { colors, styles };
}
