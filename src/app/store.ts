import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import networkReducer from '../shared/network/networkSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    network: networkReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
