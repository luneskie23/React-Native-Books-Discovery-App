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
import { clearAuthError, registerUser } from '../authSlice';
import { FormInput } from '../components/FormInput';
import { RegisterFormValues, registerSchema } from '../validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector(state => state.auth);
  const isOffline = useAppSelector(state => state.network.isOffline);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const onSubmit = async (values: RegisterFormValues) => {
    dispatch(clearAuthError());
    const result = await dispatch(
      registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      }),
    );

    if (registerUser.fulfilled.match(result)) {
      navigation.navigate('Login', { registeredUsername: result.payload });
    }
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
          <View style={styles.formContainer}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to Sign In"
              onPress={() => navigation.goBack()}
              style={[
                styles.backRow,
                { minHeight: theme.touchTarget.minSize },
              ]}>
              <AppIcon
                name="arrow-left"
                size={18}
                color={theme.colors.primary}
              />
              <Text
                style={[
                  theme.typography.subtitle,
                  { color: theme.colors.primary },
                ]}>
                Back to Sign In
              </Text>
            </Pressable>

            <Text
              style={[
                theme.typography.display,
                styles.title,
                { color: theme.colors.textPrimary },
              ]}>
              Create Account
            </Text>
            <Text
              style={[
                theme.typography.body,
                styles.subtitle,
                { color: theme.colors.textSecondary },
              ]}>
              Register via DummyJSON and start curating your reading list.
            </Text>

            {error ? (
              <View
                testID="register-api-error"
                style={[
                  styles.errorBanner,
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

            <View style={styles.rowFields}>
              <View style={styles.halfField}>
                <Controller
                  control={control}
                  name="firstName"
                  render={({ field: { onChange, value } }) => (
                    <FormInput
                      testID="register-firstname-input"
                      label="First Name"
                      icon="user"
                      placeholder="Alex"
                      autoCapitalize="words"
                      value={value}
                      onChangeText={onChange}
                      error={errors.firstName?.message}
                    />
                  )}
                />
              </View>
              <View style={styles.halfField}>
                <Controller
                  control={control}
                  name="lastName"
                  render={({ field: { onChange, value } }) => (
                    <FormInput
                      testID="register-lastname-input"
                      label="Last Name"
                      icon="user"
                      placeholder="Reader"
                      autoCapitalize="words"
                      value={value}
                      onChangeText={onChange}
                      error={errors.lastName?.message}
                    />
                  )}
                />
              </View>
            </View>

            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, value } }) => (
                <FormInput
                  testID="register-username-input"
                  label="Username"
                  icon="at-sign"
                  placeholder="alex.reader"
                  value={value}
                  onChangeText={onChange}
                  error={errors.username?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <FormInput
                  testID="register-email-input"
                  label="Email"
                  icon="mail"
                  placeholder="alex@example.com"
                  keyboardType="email-address"
                  value={value}
                  onChangeText={onChange}
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <FormInput
                  testID="register-password-input"
                  label="Password"
                  icon="lock"
                  placeholder="Minimum 6 characters"
                  value={value}
                  onChangeText={onChange}
                  isPassword
                  error={errors.password?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <FormInput
                  testID="register-confirm-password-input"
                  label="Confirm Password"
                  icon="lock"
                  placeholder="Re-enter password"
                  value={value}
                  onChangeText={onChange}
                  isPassword
                  error={errors.confirmPassword?.message}
                />
              )}
            />

            <PrimaryButton
              testID="register-submit-button"
              label="Register"
              icon="user-plus"
              loading={isLoading}
              disabled={isOffline}
              onPress={handleSubmit(onSubmit)}
              style={styles.submitButton}
            />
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
    paddingVertical: 16,
  },
  formContainer: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  title: {
    marginBottom: 6,
  },
  subtitle: {
    marginBottom: 20,
  },
  errorBanner: {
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
  rowFields: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  submitButton: {
    marginTop: 8,
  },
});
