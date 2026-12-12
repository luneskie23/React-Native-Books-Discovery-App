import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppIcon } from '../../../shared/components/AppIcon';
import { OfflineBanner } from '../../../shared/components/OfflineBanner';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { useTheme } from '../../../shared/theme/ThemeContext';
import type { AuthStackParamList } from '../../../shared/types/navigation';
import {
  clearAuthError,
  clearRegistrationSuccess,
  loginUser,
} from '../authSlice';
import { FormInput } from '../components/FormInput';
import { LoginFormValues, loginSchema } from '../validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation, route }) => {
  const { theme, mode, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();
  const { isLoading, error, registrationSuccessUsername } = useAppSelector(
    state => state.auth,
  );
  const isOffline = useAppSelector(state => state.network.isOffline);

  const prefilledUsername =
    route.params?.registeredUsername ?? registrationSuccessUsername ?? '';

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: prefilledUsername,
      password: '',
    },
  });

  useEffect(() => {
    if (prefilledUsername) {
      setValue('username', prefilledUsername);
    }
  }, [prefilledUsername, setValue]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
      dispatch(clearRegistrationSuccess());
    };
  }, [dispatch]);

  const onSubmit = (values: LoginFormValues) => {
    dispatch(clearAuthError());
    dispatch(loginUser(values));
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <OfflineBanner visible={isOffline} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.topActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              onPress={toggleTheme}
              style={[
                styles.themeButton,
                {
                  minWidth: theme.touchTarget.minSize,
                  minHeight: theme.touchTarget.minSize,
                  borderRadius: theme.radii.pill,
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}>
              <AppIcon
                name={mode === 'dark' ? 'sun' : 'moon'}
                size={18}
                color={theme.colors.textPrimary}
              />
            </Pressable>
          </View>

          <View style={styles.formContainer}>
            <View
              style={[
                styles.logoBadge,
                { backgroundColor: theme.colors.accentSoft },
              ]}>
              <AppIcon
                name="book-open"
                size={30}
                color={theme.colors.primary}
              />
            </View>

            <Text
              style={[
                theme.typography.display,
                styles.title,
                { color: theme.colors.textPrimary },
              ]}>
              ReadList
            </Text>
            <Text
              style={[
                theme.typography.body,
                styles.subtitle,
                { color: theme.colors.textSecondary },
              ]}>
              Sign in to discover books and manage your offline reading list.
            </Text>

            {prefilledUsername ? (
              <View
                style={[
                  styles.banner,
                  {
                    backgroundColor: theme.colors.successSoft,
                    borderColor: theme.colors.success,
                    borderRadius: theme.radii.md,
                  },
                ]}>
                <AppIcon
                  name="check-circle"
                  size={18}
                  color={theme.colors.success}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    styles.bannerText,
                    { color: theme.colors.success },
                  ]}>
                  Account simulated for @{prefilledUsername}. Sign in with a
                  valid DummyJSON account to continue.
                </Text>
              </View>
            ) : null}

            {error ? (
              <View
                testID="login-api-error"
                style={[
                  styles.banner,
                  {
                    backgroundColor: theme.colors.errorSoft,
                    borderColor: theme.colors.error,
                    borderRadius: theme.radii.md,
                  },
                ]}>
                <AppIcon
                  name="alert-circle"
                  size={18}
                  color={theme.colors.error}
                />
                <Text
                  style={[
                    theme.typography.caption,
                    styles.bannerText,
                    { color: theme.colors.error },
                  ]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, value } }) => (
                <FormInput
                  testID="login-username-input"
                  label="Username"
                  icon="user"
                  placeholder="Enter your DummyJSON username"
                  value={value}
                  onChangeText={onChange}
                  error={errors.username?.message}
                  returnKeyType="next"
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <FormInput
                  testID="login-password-input"
                  label="Password"
                  icon="lock"
                  placeholder="Enter your password"
                  value={value}
                  onChangeText={onChange}
                  isPassword
                  error={errors.password?.message}
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    handleSubmit(onSubmit)();
                  }}
                />
              )}
            />

            <PrimaryButton
              testID="login-submit-button"
              label="Sign In"
              icon="log-in"
              loading={isLoading}
              disabled={isOffline}
              onPress={handleSubmit(onSubmit)}
              style={styles.submitButton}
            />

            <Text
              style={[
                theme.typography.caption,
                styles.helperText,
                { color: theme.colors.textMuted },
              ]}>
              Tip: DummyJSON test accounts (e.g. username "emilys") are
              documented in the README.
            </Text>

            <View style={styles.footerRow}>
              <Text
                style={[
                  theme.typography.body,
                  { color: theme.colors.textSecondary },
                ]}>
                New to ReadList?
              </Text>
              <Pressable
                testID="go-to-register-button"
                accessibilityRole="button"
                onPress={() => {
                  dispatch(clearAuthError());
                  navigation.navigate('Register');
                }}
                style={[
                  styles.linkButton,
                  { minHeight: theme.touchTarget.minSize },
                ]}>
                <Text
                  style={[
                    theme.typography.subtitle,
                    { color: theme.colors.primary },
                  ]}>
                  Create an account
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  topActions: {
    alignItems: 'flex-end',
    paddingTop: 8,
  },
  themeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  formContainer: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    marginTop: 16,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    marginBottom: 6,
  },
  subtitle: {
    marginBottom: 24,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
    gap: 10,
  },
  bannerText: {
    flex: 1,
  },
  submitButton: {
    marginTop: 8,
  },
  helperText: {
    textAlign: 'center',
    marginTop: 14,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 4,
  },
  linkButton: {
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
});
