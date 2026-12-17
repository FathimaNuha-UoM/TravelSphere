import Feather from '@expo/vector-icons/Feather';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { colors } from '../../../theme';
import { selectIsCountryFavorite } from '../state/selectors';
import { toggleFavourite } from '../state/favouritesSlice';
import type { FavoriteCountry } from '../types';

interface FavoriteToggleButtonProps {
  country: FavoriteCountry;
  userId: number;
  hasJournal?: boolean;
}

export function FavoriteToggleButton({
  country,
  userId,
  hasJournal = false,
}: FavoriteToggleButtonProps) {
  const dispatch = useAppDispatch();
  const isFavorite = useAppSelector((state) =>
    selectIsCountryFavorite(state, country.countryId),
  );
  const canToggle = useAppSelector(
    (state) =>
      state.favourites.status === 'ready' &&
      (!isFavorite || state.journal.status === 'ready'),
  );
  const label = isFavorite
    ? `Remove ${country.name || 'country'} from favourites`
    : `Add ${country.name || 'country'} to favourites`;
  const toggle = () => {
    void dispatch(toggleFavourite({ userId, country }));
  };
  const onPress = () => {
    if (isFavorite && hasJournal) {
      Alert.alert(
        'Remove favourite?',
        'This country has a Travel Journal. Removing it will hide the journal until you add this country back. Your note and photo will remain saved.',
        [
          { text: 'Keep favourite', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: toggle },
        ],
      );
      return;
    }

    toggle();
  };

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled: !canToggle, selected: isFavorite }}
      disabled={!canToggle}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && canToggle && styles.pressed]}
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
