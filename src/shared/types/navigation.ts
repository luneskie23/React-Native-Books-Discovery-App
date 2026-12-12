import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  HomeFeed: undefined;
  Details: { bookId: string };
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: undefined;
};
