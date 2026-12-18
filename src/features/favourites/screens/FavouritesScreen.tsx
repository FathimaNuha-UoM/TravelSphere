import Feather from '@expo/vector-icons/Feather';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { EmptyState, LoadingState, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { CountryCard } from '../../countries/components/CountryCard';
import type { Country } from '../../countries/types';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';
import type { MainTabParamList } from '../../../navigation/types';
import { JournalStorageNotice } from '../../journal/components/JournalStorageNotice';
import { hydrateJournal, retryJournalStorage } from '../../journal/state/journalSlice';
import { selectHasJournalForCountry } from '../../journal/state/selectors';
import { FavoriteStorageNotice } from '../components/FavoriteStorageNotice';
import { FavoriteToggleButton } from '../components/FavoriteToggleButton';
import { hydrateFavourites, persistFavourites } from '../state/favouritesSlice';
import { selectFavoriteCount, selectFavoriteCountries } from '../state/selectors';
import type { FavoriteCountry } from '../types';

type Props = BottomTabScreenProps<MainTabParamList, 'Favourites'>;

interface FavoriteCountryRowProps {
  country: FavoriteCountry;
  userId: number | null;
  onOpen: () => void;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
      gap: spacing.md,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing['2xl'],
    },
    header: {
      gap: spacing.lg,
      paddingBottom: spacing.sm,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.sm,
    },
    titleText: {
      flex: 1,
      gap: spacing.xs,
    },
    title: {
      color: colors.secondary,
      fontSize: typography.fontSize.title,
      fontWeight: typography.fontWeight.bold,
    },
    subtitle: {
      color: colors.mutedText,
      fontSize: typography.fontSize.md,
      lineHeight: typography.lineHeight.normal,
    },
    separator: {
      height: spacing.md,
    },
    rowActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
  });
}

function FavoriteCountryRow({ country, userId, onOpen }: FavoriteCountryRowProps) {
  const { colors, styles } = useAppTheme(createStyles);
  const hasJournal = useAppSelector((state) =>
    selectHasJournalForCountry(state, country.countryId),
  );
  const countryData: Country = {
    name: country.name,
    alpha3Code: country.countryId,
    capital: country.capital,
    region: country.region,
    flags: { png: country.flagUrl, svg: country.flagSvgUrl },
  };

  return (
    <CountryCard
      country={countryData}
      onPress={onOpen}
      trailingAction={
        <View style={styles.rowActions}>
          {hasJournal ? (
            <View accessible accessibilityLabel="Travel journal saved">
              <Feather color={colors.primary} name="book-open" size={18} />
            </View>
          ) : null}
          {userId !== null ? (
            <FavoriteToggleButton
              country={country}
              hasJournal={hasJournal}
              userId={userId}
            />
          ) : null}
        </View>
      }
    />
  );
}

export function FavouritesScreen({ navigation }: Props) {
  const { colors, styles } = useAppTheme(createStyles);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const countries = useAppSelector(selectFavoriteCountries);
  const count = useAppSelector(selectFavoriteCount);
  const { error, status } = useAppSelector((state) => state.favourites);
  const journal = useAppSelector((state) => state.journal);

  const retryStorage = () => {
    if (!user) {
      return;
    }

    if (status === 'error') {
      void dispatch(hydrateFavourites(user.id));
    } else {
      void dispatch(persistFavourites(user.id));
    }
  };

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

  const emptyComponent =
    status === 'loading' ? (
      <LoadingState message="Restoring your saved countries..." />
    ) : status === 'error' && error ? (
      <FavoriteStorageNotice error={error} onRetry={retryStorage} status={status} />
    ) : (
      <EmptyState
        actionLabel="Explore countries"
        icon="heart"
        message="Save the places you dream of visiting, and they’ll be waiting here."
        onAction={() => navigation.navigate('Discover', { screen: 'DiscoverHome' })}
        title="Your travel list starts here"
      />
    );

  return (
    <Screen edges={['left', 'right', 'bottom']} style={styles.screen}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={countries}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyExtractor={(country) => country.countryId}
        ListEmptyComponent={emptyComponent}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.titleText}>
                <Text style={styles.title}>Favourites</Text>
                <Text style={styles.subtitle}>
                  {count} {count === 1 ? 'country' : 'countries'} saved
                </Text>
              </View>
              <Feather color={colors.accent} name="heart" size={26} />
            </View>
            {status === 'ready' && error && user ? (
              <FavoriteStorageNotice error={error} onRetry={retryStorage} status={status} />
            ) : null}
            {journal.error && user ? (
              <JournalStorageNotice
                error={journal.error}
                onRetry={retryJournal}
                status={journal.status}
              />
            ) : null}
          </View>
        }
        renderItem={({ item }) => {
          return (
            <FavoriteCountryRow
              country={item}
              onOpen={() =>
                navigation.navigate('Discover', {
                  screen: 'CountryDetails',
                  params: { countryId: item.countryId },
                })
              }
              userId={user?.id ?? null}
            />
          );
        }}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}
