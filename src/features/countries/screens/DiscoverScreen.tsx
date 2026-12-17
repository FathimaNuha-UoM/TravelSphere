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
import { colors, spacing, typography } from '../../../theme';
import type { DiscoverStackParamList } from '../../../navigation/types';
import { FavoriteStorageNotice } from '../../favourites/components/FavoriteStorageNotice';
import { FavoriteToggleButton } from '../../favourites/components/FavoriteToggleButton';
import { hydrateFavourites, persistFavourites } from '../../favourites/state/favouritesSlice';
import { toFavoriteCountry } from '../../favourites/utils/countrySummary';
import { JournalStorageNotice } from '../../journal/components/JournalStorageNotice';
import { hydrateJournal, retryJournalStorage } from '../../journal/state/journalSlice';
import { CountryCard } from '../components/CountryCard';
import { getCountriesErrorMessage, useGetCountriesQuery } from '../api/countriesApi';
import type { Country } from '../types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'DiscoverHome'>;
type RegionFilter = 'All' | 'Asia' | 'Europe' | 'Africa' | 'Americas' | 'Oceania';

const regionFilters: RegionFilter[] = [
  'All',
  'Asia',
  'Europe',
  'Africa',
  'Americas',
  'Oceania',
];

export function DiscoverScreen({ navigation }: Props) {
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
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const errorMessage = error ? getCountriesErrorMessage(error) : null;
  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username || 'traveller';

  const visibleCountries = useMemo(() => {
    return [...(countries ?? [])]
      .sort((left, right) =>
        (left.name ?? '').localeCompare(right.name ?? '', undefined, {
          sensitivity: 'base',
        }),
      )
      .filter((country) => {
        const matchesRegion =
          selectedRegion === 'All' || country.region === selectedRegion;
        const searchableText = `${country.name ?? ''} ${country.capital ?? ''}`.toLocaleLowerCase();
        return matchesRegion && searchableText.includes(normalizedSearch);
      });
  }, [countries, normalizedSearch, selectedRegion]);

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
            <View style={styles.welcomeRow}>
              <View style={styles.titleContainer}>
                <Text style={styles.greeting}>Welcome, {displayName}</Text>
                <Text style={styles.heading}>Explore the World</Text>
                <Text style={styles.subtitle}>
                  Find a place that feels like your next adventure.
                </Text>
              </View>
              <Feather color={colors.primary} name="compass" size={28} />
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
              placeholder="Search countries or capitals"
              returnKeyType="search"
              value={search}
            />

            <View style={styles.filterHeading}>
              <Text style={styles.filterLabel}>Browse by region</Text>
              {isFetching && !isLoading ? (
                <Text style={styles.refreshingLabel}>Updating…</Text>
              ) : null}
            </View>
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  header: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  titleContainer: {
    flex: 1,
    gap: spacing.xs,
  },
  greeting: {
    color: colors.primary,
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
  chip: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    backgroundColor: colors.card,
  },
  selectedChip: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  pressedChip: {
    opacity: 0.75,
  },
  chipText: {
    color: colors.secondary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  selectedChipText: {
    color: colors.white,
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
