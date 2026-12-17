import Feather from '@expo/vector-icons/Feather';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { colors } from '../../../theme';
import { selectIsCountryFavorite } from '../state/selectors';
import { toggleFavourite } from '../state/favouritesSlice';
import type { FavoriteCountry } from '../types';
import { Pressable, StyleSheet } from 'react-native';

interface FavoriteToggleButtonProps {
  country: FavoriteCountry;
  userId: number;
}

export function FavoriteToggleButton({ country, userId }: FavoriteToggleButtonProps) {
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector((state) =>
    selectIsCountryFavorite(state, country.countryId),
  );
  const isReady = useAppSelector((state) => state.favourites.status === 'ready');
  const label = isFavorite
    ? `Remove ${country.name || 'country'} from favourites`
    : `Add ${country.name || 'country'} to favourites`;

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: !isReady, selected: isFavorite }}
      disabled={!isReady}
      onPress={() => {
        void dispatch(toggleFavourite({ userId, country }));
      }}
      style={({ pressed }) => [styles.button, pressed && isReady && styles.pressed]}
    >
      <Feather
        color={isFavorite ? colors.accent : colors.mutedText}
        fill={isFavorite ? colors.accent : 'transparent'}
        name="heart"
        size={21}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: colors.background,
  },
  pressed: {
    opacity: 0.75,
  },
});
