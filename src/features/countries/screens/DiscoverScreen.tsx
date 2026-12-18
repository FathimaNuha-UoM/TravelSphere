import Feather from '@expo/vector-icons/Feather';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { EmptyState, ErrorState, Input, LoadingState, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';
import type { DiscoverStackParamList } from '../../../navigation/types';
import { FavoriteStorageNotice } from '../../favourites/components/FavoriteStorageNotice';
import { FavoriteToggleButton } from '../../favourites/components/FavoriteToggleButton';
import { hydrateFavourites, persistFavourites } from '../../favourites/state/favouritesSlice';
import { toFavoriteCountry } from '../../favourites/utils/countrySummary';
import { JournalStorageNotice } from '../../journal/components/JournalStorageNotice';
import { hydrateJournal, retryJournalStorage } from '../../journal/state/journalSlice';
import { CountryCard } from '../components/CountryCard';
import { getCountriesErrorMessage, useGetCountriesQuery } from '../api/countriesApi';
import { filterCountries, regionFilters, type RegionFilter } from '../utils/countryFilters';
import type { Country } from '../types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing['2xl'],
    },
    header: {
      gap: spacing.lg,
      paddingBottom: spacing.lg,
    },
    welcomePanel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: 24,
      backgroundColor: colors.primarySoft,
    },
    titleContainer: {
      flex: 1,
      gap: spacing.xs,
    },
    eyebrow: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.8,
    },
    greeting: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.semibold,
    },
    heading: {
      color: colors.secondary,
      fontSize: typography.fontSize.xl,
      fontWeight: typography.fontWeight.bold,
    },
    subtitle: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
      lineHeight: typography.lineHeight.tight,
    },
    compassWrap: {
      width: 42,
      height: 42,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 21,
      backgroundColor: colors.secondarySurface,
    },
    filterHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    filterLabel: {
      color: colors.secondary,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.semibold,
    },
    refreshingLabel: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
    },
    chips: {
      flexDirection: 'row',
      gap: spacing.sm,
      paddingRight: spacing.lg,
    },
    chipScrollWrap: {
      position: 'relative',
    },
    fadeEdge: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      width: 40,
      flexDirection: 'row',
    },
    fadeStep: {
      flex: 1,
    },
    chip: {
      minHeight: 48,
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      borderWidth: 1,
      borderColor: colors.secondarySurface,
      borderRadius: 24,
      backgroundColor: colors.secondarySurface,
    },
    selectedChip: {
      borderColor: colors.primaryAction,
      backgroundColor: colors.primaryAction,
    },
    pressedChip: {
      opacity: 0.75,
      transform: [{ scale: 0.97 }],
    },
    chipText: {
      color: colors.onSecondarySurface,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.medium,
    },
    selectedChipText: {
      color: colors.secondarySurface,
    },
    separator: {
      height: spacing.md,
    },
    columnWrapper: {
      gap: spacing.md,
    },
    inlineError: {
      marginTop: spacing.xs,
    },
  });
}

export function DiscoverScreen({ navigation }: Props) {
  const { colors, styles } = useAppTheme(createStyles);
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { error: favouritesError, status: favouritesStatus } = useAppSelector(
    (state) => state.favourites,
  );
  const { entries: journalEntries, error: journalError, status: journalStatus } =
    useAppSelector((state) => state.journal);
  const { data: countries, error, isFetching, isLoading, refetch } = useGetCountriesQuery();
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<RegionFilter>('All');
  const columns = width >= 720 ? 2 : 1;
  const errorMessage = error ? getCountriesErrorMessage(error) : null;
  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username || 'traveller';

  const visibleCountries = useMemo(() => {
    return filterCountries(countries ?? [], search, selectedRegion);
  }, [countries, search, selectedRegion]);

  const openCountry = useCallback(
    (country: Country) => {
      if (country.alpha3Code) {
        navigation.navigate('CountryDetails', { countryId: country.alpha3Code });
      }
    },
    [navigation],
  );

  const renderCountry = useCallback(
    ({ item }: { item: Country }) => {
      const favoriteCountry = toFavoriteCountry(item);
      return (
        <CountryCard
          country={item}
          onPress={item.alpha3Code ? () => openCountry(item) : undefined}
          trailingAction={
            favoriteCountry && user ? (
              <FavoriteToggleButton
                country={favoriteCountry}
                hasJournal={journalEntries.some(
                  (entry) => entry.countryId === favoriteCountry.countryId,
                )}
                userId={user.id}
              />
            ) : null
          }
        />
      );
    },
    [journalEntries, openCountry, user],
  );

  const keyExtractor = useCallback(
    (country: Country, index: number) =>
      country.alpha3Code || `${country.name || 'country'}-${index}`,
    [],
  );

  const emptyState = isLoading ? (
    <LoadingState message="Finding countries for your next adventure..." />
  ) : errorMessage && !countries?.length ? (
    <ErrorState
      actionLabel="Try again"
      message={errorMessage}
      onAction={() => {
        void refetch();
      }}
    />
  ) : (
    <EmptyState
      actionLabel="Clear filters"
      icon="search"
      message="Try another country name or choose a different region."
      onAction={() => {
        setSearch('');
        setSelectedRegion('All');
      }}
      title="No countries found"
    />
  );

  return (
    <Screen edges={['left', 'right', 'bottom']} style={styles.screen}>
      <FlatList
        key={`countries-${columns}`}
        columnWrapperStyle={columns > 1 ? styles.columnWrapper : undefined}
        contentContainerStyle={styles.listContent}
        data={visibleCountries}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyExtractor={keyExtractor}
        ListEmptyComponent={emptyState}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.welcomePanel}>
              <View style={styles.titleContainer}>
                <Text style={styles.eyebrow}>YOUR NEXT PASSPORT STAMP</Text>
                <Text style={styles.greeting}>Welcome, {displayName}</Text>
                <Text style={styles.heading}>Explore the World</Text>
                <Text style={styles.subtitle}>
                  Find a place that feels like your next adventure.
                </Text>
              </View>
              <View accessibilityLabel="Settings" style={styles.compassWrap}>
                <Feather color={colors.onSecondarySurface} name="settings" size={19} />
              </View>
            </View>

            {favouritesError && user ? (
              <FavoriteStorageNotice
                error={favouritesError}
                onRetry={() => {
                  if (favouritesStatus === 'error') {
                    void dispatch(hydrateFavourites(user.id));
                  } else {
                    void dispatch(persistFavourites(user.id));
                  }
                }}
                status={favouritesStatus}
              />
            ) : null}
            {journalError && user ? (
              <JournalStorageNotice
                error={journalError}
                onRetry={() => {
                  if (journalStatus === 'error') {
                    void dispatch(hydrateJournal(user.id));
                  } else {
                    void dispatch(retryJournalStorage(user.id));
                  }
                }}
                status={journalStatus}
              />
            ) : null}

            <Input
              accessibilityLabel="Search countries"
              autoCapitalize="none"
              label="Search countries"
              leadingIcon="search"
              onChangeText={setSearch}
              onTrailingIconPress={() => setSearch('')}
              placeholder="Search countries or capitals"
              returnKeyType="search"
              trailingIcon={search ? 'x' : undefined}
              trailingIconLabel="Clear search"
              value={search}
            />

            <View style={styles.filterHeading}>
              <Text style={styles.filterLabel}>Browse by region</Text>
              {isFetching && !isLoading ? (
                <Text style={styles.refreshingLabel}>Updating…</Text>
              ) : null}
            </View>
            <View style={styles.chipScrollWrap}>
              <ScrollView
                contentContainerStyle={styles.chips}
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                {regionFilters.map((region) => {
                  const isSelected = selectedRegion === region;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      key={region}
                      onPress={() => setSelectedRegion(region)}
                      style={({ pressed }) => [
                        styles.chip,
                        isSelected && styles.selectedChip,
                        pressed && styles.pressedChip,
                      ]}
                    >
                      <Text style={[styles.chipText, isSelected && styles.selectedChipText]}>
                        {region}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View pointerEvents="none" style={styles.fadeEdge}>
                {[0.08, 0.22, 0.5, 0.92].map((opacity) => (
                  <View
                    key={opacity}
                    style={[styles.fadeStep, { backgroundColor: colors.background, opacity }]}
                  />
                ))}
              </View>
            </View>

            {errorMessage && countries?.length ? (
              <ErrorState
                actionLabel="Retry"
                message={errorMessage}
                onAction={() => {
                  void refetch();
                }}
                style={styles.inlineError}
              />
            ) : null}
          </View>
        }
        numColumns={columns}
        refreshControl={
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={() => {
              void refetch();
            }}
            refreshing={isFetching && !isLoading}
            tintColor={colors.primary}
          />
        }
        renderItem={renderCountry}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}
