import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AppIcon, FeatherIconName } from './AppIcon';
import { PrimaryButton } from './PrimaryButton';

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Loading...',
}) => {
  const { theme } = useTheme();
  return (
    <View style={styles.centered} testID="loading-state">
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <Text
        style={[
          theme.typography.body,
          styles.message,
          { color: theme.colors.textSecondary },
        ]}>
        {message}
      </Text>
    </View>
  );
};

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({ title = 'Something went wrong', message, onRetry }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.centered} testID="error-state">
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: theme.colors.errorSoft },
        ]}>
        <AppIcon name="alert-circle" size={28} color={theme.colors.error} />
      </View>
      <Text
        style={[
          theme.typography.heading,
          styles.title,
          { color: theme.colors.textPrimary },
        ]}>
        {title}
      </Text>
      <Text
        style={[
          theme.typography.body,
          styles.message,
          { color: theme.colors.textSecondary },
        ]}>
        {message}
      </Text>
      {onRetry ? (
        <View style={styles.actionWrapper}>
          <PrimaryButton label="Try Again" icon="refresh-cw" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
};

export const EmptyState: React.FC<{
  icon?: FeatherIconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon = 'book-open', title, message, actionLabel, onAction }) => {
  const { theme } = useTheme();
  return (
    <View style={styles.centered} testID="empty-state">
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: theme.colors.accentSoft },
        ]}>
        <AppIcon name={icon} size={28} color={theme.colors.primary} />
      </View>
      <Text
        style={[
          theme.typography.heading,
          styles.title,
          { color: theme.colors.textPrimary },
        ]}>
        {title}
      </Text>
      <Text
        style={[
          theme.typography.body,
          styles.message,
          { color: theme.colors.textSecondary },
        ]}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <View style={styles.actionWrapper}>
          <PrimaryButton label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    textAlign: 'center',
    maxWidth: 320,
  },
  actionWrapper: {
    marginTop: 20,
    minWidth: 160,
  },
});
