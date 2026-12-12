import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { AppIcon, FeatherIconName } from '../../../shared/components/AppIcon';
import { useTheme } from '../../../shared/theme/ThemeContext';

interface FormInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  icon: FeatherIconName;
  error?: string;
  isPassword?: boolean;
  testID?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  icon,
  error,
  isPassword = false,
  testID,
  ...inputProps
}) => {
  const { theme } = useTheme();
  const [hidden, setHidden] = useState(isPassword);
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? theme.colors.error
    : focused
      ? theme.colors.primary
      : theme.colors.border;

  return (
    <View style={styles.container}>
      <Text
        style={[
          theme.typography.label,
          styles.label,
          { color: theme.colors.textSecondary },
        ]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputRow,
          {
            minHeight: theme.touchTarget.minSize,
            borderRadius: theme.radii.md,
            borderColor,
            backgroundColor: theme.colors.surface,
          },
        ]}>
        <View style={styles.leadingIcon}>
          <AppIcon
            name={icon}
            size={18}
            color={focused ? theme.colors.primary : theme.colors.textMuted}
          />
        </View>
        <TextInput
          testID={testID}
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={hidden}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            theme.typography.body,
            styles.input,
            { color: theme.colors.textPrimary },
          ]}
          {...inputProps}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(prev => !prev)}
            style={[
              styles.toggleButton,
              {
                minWidth: theme.touchTarget.minSize,
                minHeight: theme.touchTarget.minSize,
              },
            ]}>
            <AppIcon
              name={hidden ? 'eye' : 'eye-off'}
              size={18}
              color={theme.colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <AppIcon name="alert-circle" size={14} color={theme.colors.error} />
          <Text
            style={[
              theme.typography.caption,
              styles.errorText,
              { color: theme.colors.error },
            ]}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    paddingLeft: 12,
  },
  leadingIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    paddingRight: 12,
  },
  toggleButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
  },
  errorText: {
    flex: 1,
  },
});
