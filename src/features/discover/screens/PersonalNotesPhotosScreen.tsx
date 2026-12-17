import Feather from '@expo/vector-icons/Feather';
import { StyleSheet, Text, View } from 'react-native';
import { Card, Screen } from '../../../components';
import { colors, spacing, typography } from '../../../theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { DiscoverStackParamList } from '../../../navigation/types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'PersonalNotesPhotos'>;

export function PersonalNotesPhotosScreen({ route }: Props) {
  return (
    <Screen edges={['left', 'right', 'bottom']} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <View style={styles.iconWrap}>
          <Feather color={colors.primary} name="camera" size={25} />
        </View>
        <Text style={styles.title}>Your travel memories</Text>
        <Text style={styles.body}>
          Notes and photo features will be added in a later phase.
        </Text>
        <Text style={styles.countryId}>Country ID: {route.params.countryId}</Text>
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
  title: {
    color: colors.secondary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  body: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
    textAlign: 'center',
  },
  countryId: {
    marginTop: spacing.sm,
    color: colors.primary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
});
