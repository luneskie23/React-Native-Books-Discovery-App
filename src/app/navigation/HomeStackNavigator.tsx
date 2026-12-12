import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { DetailsScreen } from '../../features/books/screens/DetailsScreen';
import { HomeScreen } from '../../features/books/screens/HomeScreen';
import { useTheme } from '../../shared/theme/ThemeContext';
import type { HomeStackParamList } from '../../shared/types/navigation';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export const HomeStackNavigator: React.FC = () => {
  const { theme } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="HomeFeed"
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.surface,
        },
        headerTintColor: theme.colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}>
      <Stack.Screen
        name="HomeFeed"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Book Details' }}
      />
    </Stack.Navigator>
  );
};
