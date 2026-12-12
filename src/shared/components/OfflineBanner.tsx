import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AppIcon } from './AppIcon';

interface OfflineBannerProps {
  visible: boolean;
  lastSyncedLabel?: string | null;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  visible,
  lastSyncedLabel,
}) => {
  const { theme } = useTheme();

  if (!visible) {
    return null;
  }

  return (
    <View
      testID="offline-banner"
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.offlineBg,
          borderColor: theme.colors.offlineBorder,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.sm,
        },
      ]}>
      <AppIcon name="wifi-off" size={16} color={theme.colors.offlineText} />
      <View style={styles.textWrapper}>
        <Text
          style={[
            theme.typography.label,
            { color: theme.colors.offlineText },
          ]}>
          Offline mode — showing saved & cached books
        </Text>
        {lastSyncedLabel ? (
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.offlineText },
            ]}>
            Last synced: {lastSyncedLabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    gap: 10,
  },
  textWrapper: {
    flex: 1,
  },
});
