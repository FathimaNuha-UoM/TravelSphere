import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FavouritesScreen } from '../features/favourites/screens/FavouritesScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { spacing, typography } from '../theme';
import { useThemeColors } from '../theme/hooks';
import { DiscoverNavigator } from './DiscoverNavigator';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const colors = useThemeColors();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.mutedText,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingTop: spacing.xs,
          paddingBottom: spacing.xs,
          minHeight: 64,
        },
        tabBarItemStyle: {
          minHeight: 48,
        },
        tabBarLabelStyle: {
          fontSize: typography.fontSize.xs,
          fontWeight: typography.fontWeight.semibold,
          marginBottom: spacing.xs,
        },
      }}
    >
      <Tab.Screen
        component={DiscoverNavigator}
        name="Discover"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Feather color={color} name="compass" size={size} />
          ),
        }}
      />
      <Tab.Screen
        component={FavouritesScreen}
        name="Favourites"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Feather color={color} name="heart" size={size} />
          ),
        }}
      />
      <Tab.Screen
        component={ProfileScreen}
        name="Profile"
        options={{
          tabBarIcon: ({ color, size }) => (
            <Feather color={color} name="user" size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
