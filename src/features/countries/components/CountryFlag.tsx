import { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SvgUri } from 'react-native-svg';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';
import { getCountryFlagSources } from '../utils/countryFlagSources';
import type { CountryFlags } from '../types';

interface CountryFlagProps {
  countryName: string;
  countryCode?: string | null;
  flags?: CountryFlags | null;
  style?: StyleProp<ViewStyle>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    frame: {
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: 14,
      backgroundColor: colors.subtle,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    fallback: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 8,
      backgroundColor: colors.secondarySurface,
    },
    fallbackCode: {
      color: colors.onSecondarySurface,
      fontSize: 12,
      fontWeight: '700',
      letterSpacing: 0.8,
    },
  });
}

export function CountryFlag({
  countryName,
  countryCode,
  flags,
  style,
}: CountryFlagProps) {
  const { styles } = useAppTheme(createStyles);
  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const sources = getCountryFlagSources(flags, countryCode);
  const source = sources.find((url) => !failedUrls.includes(url));
  const isSvgSource = source?.toLowerCase().split(/[?#]/, 1)[0].endsWith('.svg') ?? false;
  const markFailed = (url: string) => {
    setFailedUrls((current) => (current.includes(url) ? current : [...current, url]));
  };

  return (
    <View style={[styles.frame, style]}>
      {source ? (
        isSvgSource ? (
          <SvgUri
            accessibilityLabel={`${countryName} flag`}
            height="100%"
            onError={() => markFailed(source)}
            preserveAspectRatio="xMidYMid meet"
            uri={source}
            width="100%"
          />
        ) : (
          <Image
            accessibilityLabel={`${countryName} flag`}
            onError={() => markFailed(source)}
            resizeMode="contain"
            source={{ uri: source }}
            style={styles.image}
          />
        )
      ) : (
        <View accessibilityLabel={`${countryName} flag unavailable`} style={styles.fallback}>
          {countryCode ? (
            <Text style={styles.fallbackCode}>{countryCode.toUpperCase()}</Text>
          ) : (
            <Text style={styles.fallbackCode}>--</Text>
          )}
        </View>
      )}
    </View>
  );
}
