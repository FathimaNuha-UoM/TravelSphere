import Feather from '@expo/vector-icons/Feather';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Button, Card, EmptyState, ErrorState, LoadingState, Screen } from '../../../components';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';
import type { DiscoverStackParamList } from '../../../navigation/types';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { FavoriteStorageNotice } from '../../favourites/components/FavoriteStorageNotice';
import { FavoriteToggleButton } from '../../favourites/components/FavoriteToggleButton';
import { hydrateFavourites, persistFavourites } from '../../favourites/state/favouritesSlice';
import { selectIsCountryFavorite } from '../../favourites/state/selectors';
import { toFavoriteCountry } from '../../favourites/utils/countrySummary';
import { JournalPhotoPreview } from '../../journal/components/JournalPhotoPreview';
import { JournalStorageNotice } from '../../journal/components/JournalStorageNotice';
import { hydrateJournal, retryJournalStorage } from '../../journal/state/journalSlice';
import { selectJournalEntryByCountryId } from '../../journal/state/selectors';
import { CountryFlag } from '../components/CountryFlag';
import { getCountriesErrorMessage, useGetCountryByCodeQuery } from '../api/countriesApi';
import { hasCountryInformation } from '../utils/countryInformation';
import type { ComponentProps } from 'react';
import type { CountryCurrency, CountryLanguage } from '../types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CountryDetails'>;

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    content: {
      flexGrow: 1,
      paddingBottom: spacing['2xl'],
    },
    backButton: {
      alignSelf: 'flex-start',
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.sm,
    },
    state: {
      flex: 1,
      justifyContent: 'center',
    },
    sections: {
      gap: spacing.lg,
    },
    hero: {
      gap: spacing.md,
      padding: spacing.lg,
    },
    flagFrame: {
      width: '100%',
      borderRadius: 18,
    },
    countryName: {
      color: colors.secondary,
      fontSize: typography.fontSize.title,
      fontWeight: typography.fontWeight.bold,
      lineHeight: typography.lineHeight.title,
      textAlign: 'center',
    },
    countryCode: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
      textAlign: 'center',
    },
    actionGroup: {
      alignItems: 'center',
      gap: spacing.xs,
      marginTop: spacing.xs,
    },
    helperText: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
      textAlign: 'center',
    },
    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionTitle: {
      color: colors.secondary,
      fontSize: typography.fontSize.lg,
      fontWeight: typography.fontWeight.bold,
    },
    updating: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
    },
    infoGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    infoCard: {
      aspectRatio: 2,
      minHeight: 0,
      flexGrow: 0,
      justifyContent: 'center',
      gap: spacing.xs,
      padding: 14,
      borderRadius: 16,
    },
    infoCardHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    infoCardLabel: {
      flex: 1,
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.semibold,
    },
    infoCardValue: {
      color: colors.secondary,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.bold,
      lineHeight: 16,
    },
    additionalInfoCard: {
      flexDirection: 'row',
      gap: spacing.md,
      padding: 14,
      borderRadius: 16,
    },
    additionalInfoItem: {
      flex: 1,
      gap: spacing.xs,
    },
    additionalInfoLabel: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.semibold,
    },
    additionalInfoValue: {
      color: colors.secondary,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.semibold,
    },
    notesCard: {
      gap: spacing.md,
    },
    journalNote: {
      color: colors.secondary,
      fontSize: typography.fontSize.md,
      lineHeight: typography.lineHeight.normal,
    },
    journalPhoto: {
      width: '100%',
      minHeight: 180,
    },
    notesHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    notesIcon: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      backgroundColor: colors.primarySoft,
    },
    notesTitleContainer: {
      flex: 1,
      gap: spacing.xs,
    },
    notesTitle: {
      color: colors.secondary,
      fontSize: typography.fontSize.md,
      fontWeight: typography.fontWeight.bold,
    },
    phaseLabel: {
      color: colors.primaryText,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.6,
    },
    mutedText: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
      lineHeight: typography.lineHeight.normal,
      textAlign: 'center',
    },
  });
}

function formatNumber(value: number | null | undefined): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? new Intl.NumberFormat('en').format(value)
    : 'Not available';
}

function formatPopulation(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 'Not available';
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return formatNumber(value);
}

function formatArea(value: number | null | undefined): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? `${formatNumber(value)} km²`
    : 'Not available';
}

function formatCurrencies(currencies: CountryCurrency[] | null | undefined): string {
  const formatted = (currencies ?? [])
    .map((currency) => {
      const name = currency.name?.trim() || currency.code?.trim();
      if (!name) {
        return null;
      }

      const symbol = currency.symbol?.trim();
      return symbol ? `${name} (${symbol})` : name;
    })
    .filter((currency): currency is string => currency !== null);

  return formatted.length > 0 ? [...new Set(formatted)].join(', ') : 'Not available';
}

function formatLanguages(languages: CountryLanguage[] | null | undefined): string {
  const formatted = (languages ?? [])
    .map((language) => {
      const name = language.name?.trim() || language.nativeName?.trim();
      if (!name) {
        return null;
      }

      const nativeName = language.nativeName?.trim();
      return nativeName && nativeName !== name ? `${name} (${nativeName})` : name;
    })
    .filter((language): language is string => language !== null);

  return formatted.length > 0 ? [...new Set(formatted)].join(', ') : 'Not available';
}

export function CountryDetailsScreen({ navigation, route }: Props) {
  const { colors, styles } = useAppTheme(createStyles);
  const { countryId } = route.params;
  const { width } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { error: favouritesError, status: favouritesStatus } = useAppSelector(
    (state) => state.favourites,
  );
  const isFavorite = useAppSelector((state) =>
    selectIsCountryFavorite(state, countryId),
  );
  const journal = useAppSelector((state) => state.journal);
  const journalEntry = useAppSelector((state) =>
    selectJournalEntryByCountryId(state, countryId),
  );
  const { data: country, error, isFetching, isLoading, refetch } =
    useGetCountryByCodeQuery(countryId);

  const countryName = country?.name?.trim() || 'Country name unavailable';
  const favoriteCountry = country ? toFavoriteCountry(country, countryId) : null;
  const errorMessage = error ? getCountriesErrorMessage(error) : null;
  const hasCountryInfo = hasCountryInformation(country);
  const cardWidth = (width - spacing.lg * 2 - 12) / 2;
  const flagHeight = Math.min(Math.max(width * 0.42, 150), 250);
  const renderInfoCard = (
    icon: ComponentProps<typeof Feather>['name'],
    label: string,
    value: string,
    valueLines: 1 | 2 = 1,
  ) => (
    <Card style={[styles.infoCard, { width: cardWidth }]}>
      <View style={styles.infoCardHeading}>
        <Feather color={colors.primary} name={icon} size={15} />
        <Text ellipsizeMode="tail" numberOfLines={1} style={styles.infoCardLabel}>
          {label}
        </Text>
      </View>
      <Text
        ellipsizeMode="tail"
        numberOfLines={valueLines}
        style={styles.infoCardValue}
      >
        {value}
      </Text>
    </Card>
  );
  const retryJournal = () => {
    if (!user) {
      return;
    }

    if (journal.status === 'error') {
      void dispatch(hydrateJournal(user.id));
    } else {
      void dispatch(retryJournalStorage(user.id));
    }
  };

  return (
    <Screen scrollable contentContainerStyle={styles.content}>
      <Button
        icon="arrow-left"
        onPress={() => navigation.goBack()}
        style={styles.backButton}
        title="Back to Discover"
        variant="ghost"
      />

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

      {isLoading && !country ? (
        <LoadingState message="Loading country details..." style={styles.state} />
      ) : errorMessage && (!country || !hasCountryInfo) ? (
        <ErrorState
          actionLabel="Try again"
          message={errorMessage}
          onAction={() => {
            void refetch();
          }}
          style={styles.state}
        />
      ) : !hasCountryInfo || !country ? (
        <EmptyState
          icon="map"
          message={`No country details are available for ${countryId}.`}
          style={styles.state}
          title="Country details unavailable"
        />
      ) : (
        <View style={styles.sections}>
          {errorMessage ? (
            <ErrorState
              actionLabel="Retry"
              message={errorMessage}
              onAction={() => {
                void refetch();
              }}
            />
          ) : isFetching ? (
            <LoadingState message="Refreshing country details..." />
          ) : null}

          <Card style={styles.hero}>
            <CountryFlag
              countryCode={country.alpha3Code || countryId}
              countryName={countryName}
              flags={country.flags}
              style={[styles.flagFrame, { height: flagHeight }]}
            />
            <Text style={styles.countryName}>{countryName}</Text>
            <Text style={styles.countryCode}>Country code · {country.alpha3Code || countryId}</Text>
            <View style={styles.actionGroup}>
              {favoriteCountry && user ? (
                <FavoriteToggleButton
                  country={favoriteCountry}
                  hasJournal={Boolean(journalEntry)}
                  userId={user.id}
                />
              ) : null}
              <Text style={styles.helperText}>
                {isFavorite ? 'Saved to your favourites' : 'Add to your favourites'}
              </Text>
            </View>
          </Card>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>At a glance</Text>
            {isFetching ? <Text style={styles.updating}>Updating…</Text> : null}
          </View>
          <View style={styles.infoGrid}>
            {renderInfoCard('users', 'POPULATION', formatPopulation(country.population))}
            {renderInfoCard('globe', 'REGION', country.region?.trim() || 'Not available')}
            {renderInfoCard('map', 'SUBREGION', country.subregion?.trim() || 'Not available')}
            {renderInfoCard('maximize', 'AREA', formatArea(country.area))}
            {renderInfoCard(
              'credit-card',
              'CURRENCY',
              formatCurrencies(country.currencies),
              2,
            )}
            {renderInfoCard('hash', 'COUNTRY CODE', country.alpha3Code || countryId)}
          </View>
          <Card style={styles.additionalInfoCard}>
            <View style={styles.additionalInfoItem}>
              <Text style={styles.additionalInfoLabel}>CAPITAL</Text>
              <Text
                ellipsizeMode="tail"
                numberOfLines={1}
                style={styles.additionalInfoValue}
              >
                {country.capital?.trim() || 'Not available'}
              </Text>
            </View>
            <View style={styles.additionalInfoItem}>
              <Text style={styles.additionalInfoLabel}>LANGUAGES</Text>
              <Text
                ellipsizeMode="tail"
                numberOfLines={2}
                style={styles.additionalInfoValue}
              >
                {formatLanguages(country.languages)}
              </Text>
            </View>
          </Card>

          <Card style={styles.notesCard}>
            <View style={styles.notesHeading}>
              <View style={styles.notesIcon}>
                <Feather color={colors.primary} name="book-open" size={20} />
              </View>
              <View style={styles.notesTitleContainer}>
                <Text style={styles.notesTitle}>Travel Journal</Text>
                <Text style={styles.phaseLabel}>YOUR PERSONAL MEMORIES</Text>
              </View>
            </View>
            {!isFavorite ? (
              <Text style={styles.mutedText}>
                Add this country to your favourites to create a Travel Journal.
              </Text>
            ) : journal.status === 'loading' ? (
              <LoadingState message="Loading your travel journal..." />
            ) : journal.status === 'error' && journal.error ? (
              <JournalStorageNotice
                error={journal.error}
                onRetry={retryJournal}
                status={journal.status}
              />
            ) : (
              <>
                {journal.status === 'ready' && journal.error ? (
                  <JournalStorageNotice
                    error={journal.error}
                    onRetry={retryJournal}
                    status={journal.status}
                  />
                ) : null}
                {journalEntry?.note ? (
                  <Text style={styles.journalNote}>{journalEntry.note}</Text>
                ) : null}
                {journalEntry?.photoUri ? (
                  <JournalPhotoPreview
                    style={styles.journalPhoto}
                    uri={journalEntry.photoUri}
                  />
                ) : null}
                {!journalEntry ? (
                  <Text style={styles.mutedText}>
                    Save a note or photo to remember this place.
                  </Text>
                ) : null}
              </>
            )}
            <Button
              disabled={!isFavorite || journal.status !== 'ready'}
              icon={journalEntry ? 'edit-3' : 'book-open'}
              onPress={() => navigation.navigate('TravelJournal', { countryId })}
              title={journalEntry ? 'Edit Travel Journal' : 'Add Travel Journal'}
              variant="outline"
            />
          </Card>
        </View>
      )}
    </Screen>
  );
}
