import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CountryDetailsScreen } from '../features/countries/screens/CountryDetailsScreen';
import { DiscoverScreen } from '../features/countries/screens/DiscoverScreen';
import { TravelJournalScreen } from '../features/journal/screens/TravelJournalScreen';
import { colors, typography } from '../theme';
import type { DiscoverStackParamList } from './types';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

export function DiscoverNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="DiscoverHome"
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.secondary,
        headerTitleStyle: { fontWeight: typography.fontWeight.semibold },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        component={DiscoverScreen}
        name="DiscoverHome"
        options={{ title: 'Discover' }}
      />
      <Stack.Screen
        component={CountryDetailsScreen}
        name="CountryDetails"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        component={TravelJournalScreen}
        name="TravelJournal"
        options={{ title: 'Travel Journal' }}
      />
    </Stack.Navigator>
  );
}
