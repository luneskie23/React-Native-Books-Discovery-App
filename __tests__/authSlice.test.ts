import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import * as Keychain from 'react-native-keychain';
import authReducer, {
  loginUser,
  logoutUser,
  registerUser,
  restoreSession,
} from '../src/features/auth/authSlice';
import booksReducer from '../src/features/books/booksSlice';
import favouritesReducer from '../src/features/favourites/favouritesSlice';
import networkReducer from '../src/shared/network/networkSlice';

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      books: booksReducer,
      favourites: favouritesReducer,
      network: networkReducer,
    },
  });
}

describe('authSlice and secure Keychain token storage', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await Keychain.resetGenericPassword();
    await AsyncStorage.clear();
  });

  it('stores token in Keychain (never AsyncStorage) on login and clears it on logout', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () =>
        JSON.stringify({
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
          accessToken: 'jwt-secret-token',
          refreshToken: 'refresh-token',
        }),
    });
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const store = createTestStore();
    await store.dispatch(
      loginUser({ username: 'emilys', password: 'password123' }),
    );

    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user?.firstName).toBe('Emily');
    expect(Keychain.setGenericPassword).toHaveBeenCalledTimes(1);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();

    await store.dispatch(logoutUser());

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.accessToken).toBeNull();
    expect(Keychain.resetGenericPassword).toHaveBeenCalled();
  });

  it('restores saved Keychain session even when offline', async () => {
    await Keychain.setGenericPassword(
      'emilys',
      JSON.stringify({
        accessToken: 'persisted-token',
        user: {
          id: 1,
          username: 'emilys',
          email: 'emily@example.com',
          firstName: 'Emily',
          lastName: 'Johnson',
        },
      }),
    );

    globalThis.fetch = jest
      .fn()
      .mockRejectedValue(new Error('Network unavailable')) as unknown as typeof fetch;

    const store = createTestStore();
    await store.dispatch(restoreSession());

    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user?.username).toBe('emilys');
    expect(store.getState().auth.accessToken).toBe('persisted-token');
  });

  it('records simulated registration username for redirect to Login', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () =>
        JSON.stringify({
          id: 209,
          firstName: 'Alex',
          lastName: 'Reader',
          username: 'alex.reader',
          email: 'alex@example.com',
        }),
    }) as unknown as typeof fetch;

    const store = createTestStore();
    await store.dispatch(
      registerUser({
        firstName: 'Alex',
        lastName: 'Reader',
        username: 'alex.reader',
        email: 'alex@example.com',
        password: 'password123',
      }),
    );

    expect(store.getState().auth.registrationSuccessUsername).toBe(
      'alex.reader',
    );
  });
});
