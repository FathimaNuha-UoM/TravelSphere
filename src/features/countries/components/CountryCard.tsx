import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Card } from '../../../components';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';
import { CountryFlag } from './CountryFlag';
import type { Country } from '../types';

interface CountryCardProps {
  country: Country;
  onPress?: () => void;
  trailingAction?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    countryButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    card: {
      flex: 1,
      minHeight: 96,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    pressed: {
      opacity: 0.82,
      transform: [{ scale: 0.99 }],
    },
    flagFrame: {
      width: 68,
      height: 48,
      flexShrink: 0,
    },
    details: {
      flex: 1,
      minWidth: 0,
      gap: spacing.xs,
    },
    name: {
      color: colors.secondary,
      fontSize: typography.fontSize.md,
      fontWeight: typography.fontWeight.bold,
    },
    metadata: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
    },
    population: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
    },
    regionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    region: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.semibold,
    },
  });
}

function formatPopulation(population: number | null | undefined): string | null {
  if (typeof population !== 'number' || !Number.isFinite(population)) {
    return null;
  }

  return `Pop: ${new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(population)}`;
}

export function CountryCard({ country, onPress, trailingAction, style }: CountryCardProps) {
  const { colors, styles } = useAppTheme(createStyles);
  const name = country.name?.trim() || 'Country name unavailable';
  const population = formatPopulation(country.population);

  return (
    <Card style={[styles.card, style]}>
      <Pressable
        accessibilityLabel={onPress ? `View details for ${name}` : name}
        accessibilityRole={onPress ? 'button' : undefined}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.countryButton, pressed && styles.pressed]}
      >
        <CountryFlag
          countryCode={country.alpha3Code}
          countryName={name}
          flags={country.flags}
          style={styles.flagFrame}
        />
        <View style={styles.details}>
          <Text ellipsizeMode="tail" numberOfLines={1} style={styles.name}>
            {name}
          </Text>
          <Text numberOfLines={1} style={styles.metadata}>
            Capital: {country.capital?.trim() || 'Not available'}
          </Text>
          {population ? <Text style={styles.population}>{population}</Text> : null}
          <View style={styles.regionRow}>
            <Feather color={colors.mutedText} name="map-pin" size={14} />
            <Text style={styles.region}>
              {country.region?.trim() || 'Region unavailable'}
            </Text>
          </View>
        </View>
      </Pressable>
      {trailingAction}
    </Card>
  );
}
