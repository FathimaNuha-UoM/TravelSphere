import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';

interface JournalPhotoPreviewProps {
  uri: string;
  style?: StyleProp<ViewStyle>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    frame: {
      aspectRatio: 4 / 3,
      minHeight: 180,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 18,
      backgroundColor: colors.subtle,
    },
    image: {
      width: '100%',
      height: '100%',
      minHeight: 180,
    },
    missing: {
      minHeight: 180,
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.sm,
      padding: spacing.lg,
    },
    message: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
      textAlign: 'center',
    },
  });
}

export function JournalPhotoPreview({ uri, style }: JournalPhotoPreviewProps) {
  const { colors, styles } = useAppTheme(createStyles);
  const [unavailableUri, setUnavailableUri] = useState<string | null>(null);
  const unavailable = unavailableUri === uri;

  return (
    <View style={[styles.frame, style]}>
      {!unavailable ? (
        <Image
          accessibilityLabel="Saved travel journal photo"
          onError={() => setUnavailableUri(uri)}
          resizeMode="cover"
          source={{ uri }}
          style={styles.image}
        />
      ) : (
        <View style={styles.missing}>
          <Feather color={colors.mutedText} name="image" size={28} />
          <Text style={styles.message}>This saved photo is unavailable on this device.</Text>
        </View>
      )}
    </View>
  );
}
