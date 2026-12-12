import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import booksReducer from '../features/books/booksSlice';
import favouritesReducer from '../features/favourites/favouritesSlice';
import networkReducer from '../shared/network/networkSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    books: booksReducer,
    favourites: favouritesReducer,
    network: networkReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
