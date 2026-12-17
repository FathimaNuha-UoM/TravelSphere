import Feather from '@expo/vector-icons/Feather';
import type { ReactNode } from 'react';
import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Card } from '../../../components';
import { colors, spacing, typography } from '../../../theme';
import type { Country } from '../types';

interface CountryCardProps {
  country: Country;
  onPress?: () => void;
  trailingAction?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function CountryCard({ country, onPress, trailingAction, style }: CountryCardProps) {
  const [failedFlagUrl, setFailedFlagUrl] = useState<string | null>(null);
  const flagUrl = country.flags?.png || country.flags?.svg;
  const flagFailed = flagUrl !== undefined && flagUrl === failedFlagUrl;
  const name = country.name?.trim() || 'Country name unavailable';

  return (
    <Card style={[styles.card, style]}>
      <Pressable
        accessibilityLabel={onPress ? `View details for ${name}` : name}
        accessibilityRole={onPress ? 'button' : undefined}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.countryButton, pressed && styles.pressed]}
      >
        <View style={styles.flagFrame}>
          {flagUrl && !flagFailed ? (
            <Image
              accessibilityLabel={`${name} flag`}
              onError={() => setFailedFlagUrl(flagUrl ?? null)}
              resizeMode="cover"
              source={{ uri: flagUrl }}
              style={styles.flag}
            />
          ) : (
            <View style={styles.flagFallback}>
              <Feather color={colors.mutedText} name="flag" size={22} />
              <Text style={styles.fallbackText}>Flag unavailable</Text>
            </View>
          )}
        </View>
        <View style={styles.details}>
          <Text numberOfLines={2} style={styles.name}>
            {name}
          </Text>
          <Text numberOfLines={1} style={styles.metadata}>
            Capital: {country.capital?.trim() || 'Not available'}
          </Text>
          <View style={styles.regionRow}>
            <Feather color={colors.primary} name="map-pin" size={14} />
            <Text style={styles.region}>
              {country.region?.trim() || 'Region unavailable'}
            </Text>
          </View>
        </View>
        {onPress ? (
          <Feather color={colors.mutedText} name="chevron-right" size={20} />
        ) : null}
      </Pressable>
      {trailingAction}
    </Card>
  );
}

const styles = StyleSheet.create({
  countryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  card: {
    flex: 1,
    minHeight: 116,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.82,
  },
  flagFrame: {
    width: 76,
    height: 56,
    flexShrink: 0,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.background,
  },
  flag: {
    width: '100%',
    height: '100%',
  },
  flagFallback: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  fallbackText: {
    color: colors.mutedText,
    fontSize: typography.fontSize.xs,
  },
  details: {
    flex: 1,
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
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  region: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
});
