import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError } from '../../shared/api/httpClient';
import {
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from '../../shared/types/auth';
import {
  fetchCurrentDummyJsonUser,
  loginWithDummyJson,
  registerWithDummyJson,
} from './authApi';
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from './tokenStorage';

export interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isRestoring: boolean;
  isLoading: boolean;
  error: string | null;
  registrationSuccessUsername: string | null;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isRestoring: true,
  isLoading: false,
  error: null,
  registrationSuccessUsername: null,
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const saved = await loadAuthSession();
      if (!saved) {
        return null;
      }

      try {
        const freshUser = await fetchCurrentDummyJsonUser(saved.accessToken);
        const updatedSession = { ...saved, user: freshUser };
        await saveAuthSession(updatedSession);
        return updatedSession;
      } catch (err) {
        // Keep cached Keychain session when offline so offline-first browsing works after restart
        if (err instanceof ApiError && err.status === 401) {
          await clearAuthSession();
          return null;
        }
        return saved;
      }
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Failed to restore session.'),
      );
    }
  },
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (payload: LoginRequest, { rejectWithValue }) => {
    try {
      const session = await loginWithDummyJson(payload);
      await saveAuthSession(session);
      return session;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(
          error,
          'Login failed. Please check your username and password.',
        ),
      );
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (payload: RegisterRequest, { rejectWithValue }) => {
    try {
      const response = await registerWithDummyJson(payload);
      return response.username || payload.username;
    } catch (error) {
      return rejectWithValue(
        getErrorMessage(error, 'Registration failed. Please try again.'),
      );
    }
  },
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  await clearAuthSession();
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    clearRegistrationSuccess(state) {
      state.registrationSuccessUsername = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.pending, state => {
        state.isRestoring = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isRestoring = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.accessToken = action.payload.accessToken;
          state.isAuthenticated = true;
        } else {
          state.user = null;
          state.accessToken = null;
          state.isAuthenticated = false;
        }
      })
      .addCase(restoreSession.rejected, state => {
        state.isRestoring = false;
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
      })
      .addCase(loginUser.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.registrationSuccessUsername = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Unable to sign in.';
      })
      .addCase(registerUser.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.registrationSuccessUsername = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Unable to create account.';
      })
      .addCase(logoutUser.fulfilled, state => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearAuthError, clearRegistrationSuccess } = authSlice.actions;
export default authSlice.reducer;
