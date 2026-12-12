import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { FavouritesScreen } from '../../features/favourites/screens/FavouritesScreen';
import { AppIcon } from '../../shared/components/AppIcon';
import { useTheme } from '../../shared/theme/ThemeContext';
import type { MainTabParamList } from '../../shared/types/navigation';
import { useAppSelector } from '../hooks';
import { HomeStackNavigator } from './HomeStackNavigator';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderHomeIcon = ({ color, size }: { color: string; size: number }) => (
  <AppIcon name="book-open" size={size} color={color} />
);

const renderFavouritesIcon = ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => <AppIcon name="heart" size={size} color={color} />;

export const MainTabNavigator: React.FC = () => {
  const { theme } = useTheme();
  const favouritesCount = useAppSelector(state => state.favourites.items.length);

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          minHeight: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'Home',
          tabBarIcon: renderHomeIcon,
        }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          title: 'Favourites',
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.primary,
            color: theme.colors.primaryText,
          },
          tabBarIcon: renderFavouritesIcon,
        }}
      />
    </Tab.Navigator>
  );
};
