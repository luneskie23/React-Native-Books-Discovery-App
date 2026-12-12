import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AppIcon, FeatherIconName } from './AppIcon';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: FeatherIconName;
  variant?: 'solid' | 'outline';
  style?: ViewStyle;
  testID?: string;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  label,
  onPress,
  loading = false,
  disabled = false,
  icon,
  variant = 'solid',
  style,
  testID,
}) => {
  const { theme } = useTheme();
  const isDisabled = disabled || loading;

  const backgroundColor =
    variant === 'solid'
      ? isDisabled
        ? theme.colors.textMuted
        : theme.colors.primary
      : 'transparent';

  const textColor =
    variant === 'solid' ? theme.colors.primaryText : theme.colors.primary;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          minHeight: theme.touchTarget.minSize,
          borderRadius: theme.radii.md,
          paddingHorizontal: theme.spacing.lg,
          backgroundColor:
            pressed && variant === 'solid' && !isDisabled
              ? theme.colors.primaryPressed
              : backgroundColor,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor:
            variant === 'outline' ? theme.colors.primary : 'transparent',
          opacity: pressed && variant === 'outline' ? 0.75 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {icon ? <AppIcon name={icon} size={18} color={textColor} /> : null}
          <Text style={[theme.typography.subtitle, { color: textColor }]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
