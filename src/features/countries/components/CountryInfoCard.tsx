import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Card } from '../../../components';
import { colors, spacing, typography } from '../../../theme';

type IconName = ComponentProps<typeof Feather>['name'];

interface CountryInfoCardProps {
  icon: IconName;
  label: string;
  value: string;
  style?: StyleProp<ViewStyle>;
}

export function CountryInfoCard({ icon, label, value, style }: CountryInfoCardProps) {
  return (
    <Card style={[styles.card, style]}>
      <View style={styles.heading}>
        <View style={styles.iconWrap}>
          <Feather color={colors.primary} name={icon} size={17} />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 104,
    flexGrow: 0,
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#CCFBF1',
  },
  label: {
    flex: 1,
    color: colors.mutedText,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  value: {
    color: colors.secondary,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    lineHeight: typography.lineHeight.normal,
  },
});
