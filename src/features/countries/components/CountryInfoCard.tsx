import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Card } from '../../../components';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';

type IconName = ComponentProps<typeof Feather>['name'];

interface CountryInfoCardProps {
  icon: IconName;
  label: string;
  value: string;
  style?: StyleProp<ViewStyle>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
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
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 11,
      backgroundColor: colors.primarySoft,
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
}

export function CountryInfoCard({ icon, label, value, style }: CountryInfoCardProps) {
  const { colors, styles } = useAppTheme(createStyles);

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
