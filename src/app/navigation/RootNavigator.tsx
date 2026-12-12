import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { restoreSession } from '../../features/auth/authSlice';
import { hydrateBookCache } from '../../features/books/booksSlice';
import { hydrateFavourites } from '../../features/favourites/favouritesSlice';
import { LoadingState } from '../../shared/components/ScreenStates';
import { useNetworkMonitor } from '../../shared/network/useNetworkMonitor';
import { useTheme } from '../../shared/theme/ThemeContext';
import { useAppDispatch, useAppSelector } from '../hooks';
import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

export const RootNavigator: React.FC = () => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const { isAuthenticated, isRestoring } = useAppSelector(state => state.auth);

  useNetworkMonitor();

  useEffect(() => {
    dispatch(restoreSession());
    dispatch(hydrateBookCache());
    dispatch(hydrateFavourites());
  }, [dispatch]);

  const navTheme = useMemo(() => {
    const base = theme.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.primary,
      },
    };
  }, [theme]);

  if (isRestoring) {
    return (
      <View
        style={[
          styles.splash,
          { backgroundColor: theme.colors.background },
        ]}>
        <LoadingState message="Restoring your ReadList..." />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {isAuthenticated ? <MainTabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splash: {
    flex: 1,
  },
});
