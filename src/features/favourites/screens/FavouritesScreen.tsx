import Feather from '@expo/vector-icons/Feather';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { EmptyState, LoadingState, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { CountryCard } from '../../countries/components/CountryCard';
import type { Country } from '../../countries/types';
import { colors, spacing, typography } from '../../../theme';
import type { MainTabParamList } from '../../../navigation/types';
import { FavoriteStorageNotice } from '../components/FavoriteStorageNotice';
import { FavoriteToggleButton } from '../components/FavoriteToggleButton';
import { hydrateFavourites, persistFavourites } from '../state/favouritesSlice';
import { selectFavoriteCount, selectFavoriteCountries } from '../state/selectors';

type Props = BottomTabScreenProps<MainTabParamList, 'Favourites'>;

export function FavouritesScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const countries = useAppSelector(selectFavoriteCountries);
  const count = useAppSelector(selectFavoriteCount);
  const { error, status } = useAppSelector((state) => state.favourites);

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
          </View>
        }
        renderItem={({ item }) => {
          const country: Country = {
            name: item.name,
            alpha3Code: item.countryId,
            capital: item.capital,
            region: item.region,
            flags: item.flagUrl ? { png: item.flagUrl } : null,
          };

          return (
            <CountryCard
              country={country}
              onPress={() =>
                navigation.navigate('Discover', {
                  screen: 'CountryDetails',
                  params: { countryId: item.countryId },
                })
              }
              trailingAction={
                user ? (
                  <FavoriteToggleButton country={item} userId={user.id} />
                ) : null
              }
            />
          );
        }}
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
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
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
  },
  titleText: {
    flex: 1,
    gap: spacing.xs,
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
  separator: {
    height: spacing.md,
  },
});
