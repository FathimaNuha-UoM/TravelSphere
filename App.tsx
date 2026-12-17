import Feather from '@expo/vector-icons/Feather';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Screen,
} from './src/components';
import { colors, spacing, typography } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ComponentShowcase />
    </SafeAreaProvider>
  );
}

function ComponentShowcase() {
  const [destination, setDestination] = useState('');
  const [saved, setSaved] = useState(false);

  return (
    <Screen scrollable>
      <View style={styles.hero}>
        <View style={styles.brand}>
          <Feather color={colors.primary} name="compass" size={20} />
          <Text style={styles.brandName}>TRAVELSPHERE</Text>
        </View>
        <Text style={styles.eyebrow}>PHASE 02 · DESIGN SYSTEM</Text>
        <Text style={styles.title}>A world of{'\n'}possibilities.</Text>
        <Text style={styles.subtitle}>
          Your next adventure begins with the right inspiration.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Buttons</Text>
        <View style={styles.buttonRow}>
          <Button
            icon="search"
            onPress={() => setDestination(destination || 'Tokyo')}
            title="Explore"
          />
          <Button
            icon="heart"
            onPress={() => setSaved(!saved)}
            title="Save"
            variant="outline"
          />
        </View>
        <Button
          icon="arrow-right"
          onPress={() => setDestination('Your trip is ready to plan')}
          title="Plan a journey"
          variant="secondary"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Text input</Text>
        <Input
          label="Where to next?"
          leadingIcon="map-pin"
          onChangeText={setDestination}
          placeholder="Search countries or cities"
          value={destination}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Travel note</Text>
        <Card>
          <View style={styles.cardHeading}>
            <View style={styles.cardIcon}>
              <Feather color={colors.primary} name="map" size={20} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>A little inspiration</Text>
              <Text style={styles.cardCaption}>SANTORINI, GREECE</Text>
            </View>
            <Feather color={colors.accent} name="star" size={20} />
          </View>
          <Text style={styles.cardBody}>
            Whitewashed villages, blue horizons, and slow evenings by the sea.
            Some places stay with you long after you leave.
          </Text>
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Loading</Text>
        <Card>
          <LoadingState message="Finding your next favourite place..." />
        </Card>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Error</Text>
        <ErrorState message="We couldn't load this destination. Please try again." />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Empty state</Text>
        {saved ? (
          <Card style={styles.savedCard}>
            <Feather color={colors.success} name="check-circle" size={22} />
            <Text style={styles.savedText}>Your first favourite is ready to discover.</Text>
          </Card>
        ) : (
          <EmptyState
            actionLabel="Add a favourite"
            icon="heart"
            message="Save the places that inspire you and find them here anytime."
            onAction={() => setSaved(true)}
            title="Your travel list starts here"
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  brandName: {
    color: colors.secondary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 1.4,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 1.2,
  },
  title: {
    color: colors.secondary,
    fontSize: typography.fontSize.title,
    fontWeight: typography.fontWeight.bold,
    lineHeight: typography.lineHeight.title,
  },
  subtitle: {
    maxWidth: 320,
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.secondary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#CCFBF1',
  },
  cardText: {
    flex: 1,
    gap: spacing.xs,
  },
  cardTitle: {
    color: colors.secondary,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
  },
  cardCaption: {
    color: colors.mutedText,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    letterSpacing: 0.8,
  },
  cardBody: {
    color: colors.mutedText,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
  },
  savedCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  savedText: {
    flex: 1,
    color: colors.secondary,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
  },
});
