import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../contexts/AuthContext';
import { COLORS } from '../constants';

// Screens
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { FeedScreen } from '../screens/FeedScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { UploadScreen } from '../screens/UploadScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { VideoDetailScreen } from '../screens/VideoDetailScreen';
import { UserProfileScreen } from '../screens/UserProfileScreen';

// Types
import type {
  RootStackParamList,
  AuthStackParamList,
  MainTabParamList,
  HomeStackParamList,
} from './types';

const RootStack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createStackNavigator<HomeStackParamList>();

// Auth Stack Navigator
const AuthNavigator = () => (
  <AuthStack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: COLORS.background },
    }}
  >
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
  </AuthStack.Navigator>
);

// Home Stack Navigator (Feed + Detail screens)
const HomeNavigator = () => (
  <HomeStack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: COLORS.surface,
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
      },
      headerTintColor: COLORS.text,
      headerTitleStyle: {
        fontWeight: '700',
      },
    }}
  >
    <HomeStack.Screen
      name="Feed"
      component={FeedScreen}
      options={{ headerShown: false }}
    />
    <HomeStack.Screen
      name="VideoDetail"
      component={VideoDetailScreen}
      options={{ title: 'Chi tiết video' }}
    />
    <HomeStack.Screen
      name="UserProfile"
      component={UserProfileScreen}
      options={{ title: 'Hồ sơ' }}
    />
  </HomeStack.Navigator>
);

// Main Tab Navigator
const MainNavigator = () => (
  <MainTab.Navigator
    screenOptions={{
      tabBarStyle: {
        backgroundColor: COLORS.surface,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        height: 60,
        paddingBottom: 8,
        paddingTop: 8,
      },
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textSecondary,
      tabBarLabelStyle: {
        fontSize: 12,
        fontWeight: '600',
      },
      headerStyle: {
        backgroundColor: COLORS.surface,
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
      },
      headerTintColor: COLORS.text,
      headerTitleStyle: {
        fontWeight: '700',
      },
    }}
  >
    <MainTab.Screen
      name="Home"
      component={HomeNavigator}
      options={{
        title: 'Trang chủ',
        headerShown: false,
        tabBarIcon: ({ color }) => <TabIcon icon="🏠" color={color} />,
      }}
    />
    <MainTab.Screen
      name="Search"
      component={SearchScreen}
      options={{
        title: 'Tìm kiếm',
        tabBarIcon: ({ color }) => <TabIcon icon="🔍" color={color} />,
      }}
    />
    <MainTab.Screen
      name="Upload"
      component={UploadScreen}
      options={{
        title: 'Đăng tải',
        tabBarIcon: ({ color }) => <TabIcon icon="➕" color={color} />,
      }}
    />
    <MainTab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{
        title: 'Cá nhân',
        tabBarIcon: ({ color }) => <TabIcon icon="👤" color={color} />,
      }}
    />
  </MainTab.Navigator>
);

// Simple tab icon component
const TabIcon = ({ icon, color }: { icon: string; color: string }) => (
  <span style={{ fontSize: 24, filter: color === COLORS.primary ? 'none' : 'grayscale(1)' }}>
    {icon}
  </span>
);

// Root Navigator
export const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // Có thể thêm splash screen ở đây
  }

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <RootStack.Screen name="Main" component={MainNavigator} />
      ) : (
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
};