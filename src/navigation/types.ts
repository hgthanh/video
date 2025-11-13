import type { StackNavigationProp } from '@react-navigation/stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp, RouteProp } from '@react-navigation/native';

// Root Stack (Auth + Main)
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// Main Tab
export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  Upload: undefined;
  Profile: undefined;
};

// Home Stack
export type HomeStackParamList = {
  Feed: undefined;
  VideoDetail: { videoId: number };
  UserProfile: { userId: number };
};

// Auth Navigation Props
export type LoginScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Login'>;
export type RegisterScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Register'>;

// Main Navigation Props
export type FeedScreenNavigationProp = CompositeNavigationProp<
  StackNavigationProp<HomeStackParamList, 'Feed'>,
  BottomTabNavigationProp<MainTabParamList>
>;

export type VideoDetailScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'VideoDetail'>;
export type VideoDetailScreenRouteProp = RouteProp<HomeStackParamList, 'VideoDetail'>;

export type UserProfileScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'UserProfile'>;
export type UserProfileScreenRouteProp = RouteProp<HomeStackParamList, 'UserProfile'>;