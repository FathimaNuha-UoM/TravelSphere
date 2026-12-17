import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type DiscoverStackParamList = {
  DiscoverHome: undefined;
  CountryDetails: { countryId: string };
  PersonalNotesPhotos: { countryId: string };
};

export type MainTabParamList = {
  Discover: NavigatorScreenParams<DiscoverStackParamList>;
  Favourites: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Authentication: NavigatorScreenParams<AuthStackParamList> | undefined;
  Application: NavigatorScreenParams<MainTabParamList> | undefined;
};
