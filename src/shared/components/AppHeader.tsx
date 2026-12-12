import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AppIcon } from './AppIcon';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onLogout?: () => void;
  showThemeToggle?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  onLogout,
  showThemeToggle = true,
}) => {
  const { theme, mode, toggleTheme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.border,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.sm,
        },
      ]}>
      <View style={styles.titleBlock}>
        <Text
          numberOfLines={1}
          style={[theme.typography.title, { color: theme.colors.textPrimary }]}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            numberOfLines={1}
            style={[
              theme.typography.caption,
              { color: theme.colors.textSecondary },
            ]}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.actions}>
        {showThemeToggle ? (
          <Pressable
            testID="theme-toggle-button"
            accessibilityRole="button"
            accessibilityLabel={
              mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            onPress={toggleTheme}
            style={({ pressed }) => [
              styles.iconButton,
              {
                minWidth: theme.touchTarget.minSize,
                minHeight: theme.touchTarget.minSize,
                borderRadius: theme.radii.pill,
                backgroundColor: pressed
                  ? theme.colors.surfaceElevated
                  : 'transparent',
              },
            ]}>
            <AppIcon
              name={mode === 'dark' ? 'sun' : 'moon'}
              size={20}
              color={theme.colors.textPrimary}
            />
          </Pressable>
        ) : null}

        {onLogout ? (
          <Pressable
            testID="logout-button"
            accessibilityRole="button"
            accessibilityLabel="Log out"
            onPress={onLogout}
            style={({ pressed }) => [
              styles.iconButton,
              {
                minWidth: theme.touchTarget.minSize,
                minHeight: theme.touchTarget.minSize,
                borderRadius: theme.radii.pill,
                backgroundColor: pressed
                  ? theme.colors.errorSoft
                  : 'transparent',
              },
            ]}>
            <AppIcon name="log-out" size={20} color={theme.colors.error} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  titleBlock: {
    flex: 1,
    paddingRight: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
