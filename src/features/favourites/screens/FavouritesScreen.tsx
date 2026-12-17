import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components';
import { colors, spacing, typography } from '../../../theme';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../../../navigation/types';

type Props = BottomTabScreenProps<MainTabParamList, 'Favourites'>;

export function FavouritesScreen({ navigation }: Props) {
  return (
    <Screen scrollable>
      <View style={styles.heading}>
        <Text style={styles.title}>Favourites</Text>
        <Text style={styles.subtitle}>
          Your saved countries will appear here in a later phase.
        </Text>
      </View>
      <Card style={styles.card}>
        <View style={styles.iconWrap}>
          <Feather color={colors.accent} name="heart" size={24} />
        </View>
        <Text style={styles.cardTitle}>Sample favourite</Text>
        <Text style={styles.body}>
          This temporary item demonstrates opening country details from Favourites.
        </Text>
        <Button
          icon="arrow-right"
          onPress={() =>
            navigation.navigate('Discover', {
              screen: 'CountryDetails',
              params: { countryId: 'JP' },
            })
          }
          title="View country details"
          variant="outline"
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: {
    gap: spacing.sm,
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
    backgroundColor: '#FEF3C7',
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
