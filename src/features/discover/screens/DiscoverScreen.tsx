import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components';
import { colors, spacing, typography } from '../../../theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { DiscoverStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'Discover'>;

export function DiscoverScreen({ navigation }: Props) {
  return (
    <Screen scrollable edges={['left', 'right', 'bottom']}>
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>YOUR NEXT ADVENTURE</Text>
        <Text style={styles.title}>Discover the world</Text>
        <Text style={styles.subtitle}>
          Country discovery will be available in a later phase.
        </Text>
      </View>
      <Card style={styles.card}>
        <View style={styles.iconWrap}>
          <Feather color={colors.primary} name="globe" size={26} />
        </View>
        <Text style={styles.cardTitle}>Explore a sample destination</Text>
        <Text style={styles.body}>
          This temporary screen demonstrates the typed Discover → Country Details flow.
        </Text>
        <Button
          icon="arrow-right"
          onPress={() => navigation.navigate('CountryDetails', { countryId: 'JP' })}
          title="View sample country"
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: spacing.sm,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 1,
  },
  title: {
    color: colors.secondary,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  subtitle: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
  },
  card: {
    alignItems: 'flex-start',
  },
  iconWrap: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: '#CCFBF1',
  },
  cardTitle: {
    color: colors.secondary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  body: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
  },
});
