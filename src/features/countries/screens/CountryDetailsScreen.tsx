import Feather from '@expo/vector-icons/Feather';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Button, Card, EmptyState, ErrorState, LoadingState, Screen } from '../../../components';
import { colors, spacing, typography } from '../../../theme';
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
import { CountryInfoCard } from '../components/CountryInfoCard';
import { getCountriesErrorMessage, useGetCountryByCodeQuery } from '../api/countriesApi';
import type { CountryCurrency, CountryLanguage } from '../types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'CountryDetails'>;

function formatNumber(value: number | null | undefined): string {
  return typeof value === 'number' && Number.isFinite(value)
    ? new Intl.NumberFormat().format(value)
    : 'Not available';
}

function formatCurrencies(currencies: CountryCurrency[] | null | undefined): string {
  const formatted = (currencies ?? [])
    .map((currency) => {
      const name = currency.name?.trim() || currency.code?.trim();
      if (!name) {
        return null;
      }

      const details = [
        currency.code?.trim() !== name ? currency.code?.trim() : undefined,
        currency.symbol?.trim(),
      ].filter(Boolean);

      return details.length > 0 ? `${name} (${details.join(', ')})` : name;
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
  const [failedFlagUrl, setFailedFlagUrl] = useState<string | null>(null);
  const { data: country, error, isFetching, isLoading, refetch } =
    useGetCountryByCodeQuery(countryId);

  const flagUrl = country?.flags?.png || country?.flags?.svg || null;
  const flagFailed = flagUrl !== null && failedFlagUrl === flagUrl;
  const countryName = country?.name?.trim() || 'Country name unavailable';
  const favoriteCountry = country ? toFavoriteCountry(country, countryId) : null;
  const errorMessage = error ? getCountriesErrorMessage(error) : null;
  const hasCountryInfo = Boolean(
    country &&
      (country.name ||
        country.alpha3Code ||
        country.capital ||
        country.region ||
        country.subregion ||
        country.population != null ||
        country.area != null ||
        country.flags?.png ||
        country.flags?.svg ||
        country.currencies?.length ||
        country.languages?.length),
  );
  const cardWidth =
    width >= 720 ? (width - spacing.lg * 2 - spacing.md) / 2 : width - spacing.lg * 2;
  const flagHeight = Math.min(Math.max(width * 0.42, 150), 250);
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
            <View style={[styles.flagFrame, { height: flagHeight }]}>
              {flagUrl && !flagFailed ? (
                <Image
                  accessibilityLabel={`${countryName} flag`}
                  onError={() => setFailedFlagUrl(flagUrl)}
                  resizeMode="contain"
                  source={{ uri: flagUrl }}
                  style={styles.flag}
                />
              ) : (
                <View style={styles.flagFallback}>
                  <Feather color={colors.mutedText} name="flag" size={32} />
                  <Text style={styles.mutedText}>Flag unavailable</Text>
                </View>
              )}
            </View>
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
            <CountryInfoCard
              icon="map-pin"
              label="CAPITAL"
              style={{ width: cardWidth }}
              value={country.capital?.trim() || 'Not available'}
            />
            <CountryInfoCard
              icon="users"
              label="POPULATION"
              style={{ width: cardWidth }}
              value={formatNumber(country.population)}
            />
            <CountryInfoCard
              icon="globe"
              label="REGION"
              style={{ width: cardWidth }}
              value={country.region?.trim() || 'Not available'}
            />
            <CountryInfoCard
              icon="map"
              label="SUBREGION"
              style={{ width: cardWidth }}
              value={country.subregion?.trim() || 'Not available'}
            />
            <CountryInfoCard
              icon="maximize"
              label="AREA"
              style={{ width: cardWidth }}
              value={formatNumber(country.area)}
            />
            <CountryInfoCard
              icon="credit-card"
              label="CURRENCY"
              style={{ width: cardWidth }}
              value={formatCurrencies(country.currencies)}
            />
            <CountryInfoCard
              icon="message-circle"
              label="LANGUAGES"
              style={{ width: cardWidth }}
              value={formatLanguages(country.languages)}
            />
            <CountryInfoCard
              icon="hash"
              label="COUNTRY CODE"
              style={{ width: cardWidth }}
              value={country.alpha3Code || countryId}
            />
          </View>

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

const styles = StyleSheet.create({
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
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.background,
  },
  flag: {
    width: '100%',
    height: '100%',
  },
  flagFallback: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  countryName: {
    color: colors.secondary,
    fontSize: typography.fontSize.xl,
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
    gap: spacing.md,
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
    backgroundColor: '#CCFBF1',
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
    color: colors.primary,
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
