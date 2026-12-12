import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Book } from '../../shared/types/book';
import {
  loadStoredFavourites,
  saveStoredFavourites,
} from './favouritesStorage';

export interface FavouritesState {
  items: Book[];
  hydrated: boolean;
}

const initialState: FavouritesState = {
  items: [],
  hydrated: false,
};

export const hydrateFavourites = createAsyncThunk(
  'favourites/hydrate',
  async () => {
    return loadStoredFavourites();
  },
);

export const toggleFavouriteAndPersist = createAsyncThunk(
  'favourites/toggleAndPersist',
  async (book: Book, { getState }) => {
    const state = getState() as { favourites: FavouritesState };
    const exists = state.favourites.items.some(item => item.id === book.id);
    const updated = exists
      ? state.favourites.items.filter(item => item.id !== book.id)
      : [book, ...state.favourites.items];
    await saveStoredFavourites(updated);
    return updated;
  },
);

export const removeFavouriteAndPersist = createAsyncThunk(
  'favourites/removeAndPersist',
  async (bookId: string, { getState }) => {
    const state = getState() as { favourites: FavouritesState };
    const updated = state.favourites.items.filter(item => item.id !== bookId);
    await saveStoredFavourites(updated);
    return updated;
  },
);

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    setFavourites(state, action: PayloadAction<Book[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateFavourites.fulfilled, (state, action) => {
        state.items = action.payload;
        state.hydrated = true;
      })
      .addCase(toggleFavouriteAndPersist.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(removeFavouriteAndPersist.fulfilled, (state, action) => {
        state.items = action.payload;
      });
  },
});

export const { setFavourites } = favouritesSlice.actions;
export default favouritesSlice.reducer;
