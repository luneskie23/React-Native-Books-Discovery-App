import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { AppIcon } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../shared/theme/ThemeContext';

interface FavouriteButtonProps {
  isFavourite: boolean;
  onPress: () => void;
  showLabel?: boolean;
  style?: ViewStyle;
  testID?: string;
}

export const FavouriteButton: React.FC<FavouriteButtonProps> = ({
  isFavourite,
  onPress,
  showLabel = false,
  style,
  testID,
}) => {
  const { theme } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.25,
        useNativeDriver: true,
        speed: 40,
        bounciness: 12,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 30,
        bounciness: 8,
      }),
    ]).start();
    onPress();
  };

  const iconColor = isFavourite
    ? theme.colors.favourite
    : theme.colors.textSecondary;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={
        isFavourite ? 'Remove from favourites' : 'Add to favourites'
      }
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        showLabel ? styles.pillButton : styles.iconOnlyButton,
        {
          minWidth: theme.touchTarget.minSize,
          minHeight: theme.touchTarget.minSize,
          borderRadius: theme.radii.pill,
          backgroundColor: showLabel
            ? isFavourite
              ? theme.colors.errorSoft
              : theme.colors.surfaceElevated
            : pressed
              ? theme.colors.surfaceElevated
              : 'transparent',
          borderWidth: showLabel ? 1 : 0,
          borderColor: isFavourite
            ? theme.colors.favourite
            : theme.colors.border,
        },
        style,
      ]}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <AppIcon name="heart" size={20} color={iconColor} />
      </Animated.View>
      {showLabel ? (
        <Text
          style={[
            theme.typography.subtitle,
            { color: isFavourite ? theme.colors.favourite : theme.colors.textPrimary },
          ]}>
          {isFavourite ? 'Saved to Favourites' : 'Save to Favourites'}
        </Text>
      ) : null}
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
  iconOnlyButton: {
    paddingHorizontal: 8,
  },
  pillButton: {
    paddingHorizontal: 18,
  },
});
