import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../../components';
import { colors, typography } from '../../../theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { DiscoverStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CountryDetails'>;

export function CountryDetailsScreen({ navigation, route }: Props) {
  const { countryId } = route.params;

  return (
    <Screen edges={['left', 'right', 'bottom']} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <View style={styles.iconWrap}>
          <Feather color={colors.primary} name="map-pin" size={25} />
        </View>
        <Text style={styles.eyebrow}>COUNTRY IDENTIFIER</Text>
        <Text selectable style={styles.countryId}>
          {countryId}
        </Text>
        <Text style={styles.body}>
          Country information will be connected in a later phase.
        </Text>
        <Button
          icon="edit-3"
          onPress={() => navigation.navigate('PersonalNotesPhotos', { countryId })}
          title="Personal notes & photos"
          variant="outline"
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: '#CCFBF1',
  },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 1,
  },
  countryId: {
    color: colors.secondary,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  body: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
    textAlign: 'center',
  },
});
