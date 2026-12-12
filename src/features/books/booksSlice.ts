import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ApiError } from '../../shared/api/httpClient';
import { NetworkState } from '../../shared/network/networkSlice';
import { Book, BookDetails } from '../../shared/types/book';
import { FavouritesState } from '../favourites/favouritesSlice';
import {
  loadBookDetailsCache,
  loadBookListCache,
  saveBookDetailToCache,
  saveBookListCache,
} from './bookCacheStorage';
import {
  BookSubjectKey,
  fetchBookDetailsById,
  fetchBooksBySubject,
} from './booksApi';
import { buildFallbackBookDetails } from './mappers';

export interface BooksState {
  items: Book[];
  subject: BookSubjectKey;
  lastSyncedAt: string | null;
  isLoading: boolean;
  isRefreshing: boolean;
  isFromCache: boolean;
  error: string | null;
  detailsById: Record<string, BookDetails>;
  detailsLoading: boolean;
  detailsError: string | null;
}

const initialState: BooksState = {
  items: [],
  subject: 'fiction',
  lastSyncedAt: null,
  isLoading: false,
  isRefreshing: false,
  isFromCache: false,
  error: null,
  detailsById: {},
  detailsLoading: false,
  detailsError: null,
};

interface RootLikeState {
  books: BooksState;
  favourites: FavouritesState;
  network: NetworkState;
}

export const hydrateBookCache = createAsyncThunk(
  'books/hydrateCache',
  async () => {
    const [listCache, detailsCache] = await Promise.all([
      loadBookListCache(),
      loadBookDetailsCache(),
    ]);
    return { listCache, detailsCache };
  },
);

export const fetchBooks = createAsyncThunk(
  'books/fetchBooks',
  async (
    params: { subject?: BookSubjectKey; isRefresh?: boolean } | undefined,
    { getState, rejectWithValue },
  ) => {
    const state = getState() as RootLikeState;
    const targetSubject = params?.subject ?? state.books.subject;
    const isOffline = state.network.isOffline;

    if (isOffline) {
      const cached = await loadBookListCache();
      if (cached && cached.books.length > 0) {
        return {
          books: cached.books,
          subject: cached.subject,
          syncedAt: cached.cachedAt,
          fromCache: true,
        };
      }
      if (state.books.items.length > 0) {
        return {
          books: state.books.items,
          subject: state.books.subject,
          syncedAt: state.books.lastSyncedAt,
          fromCache: true,
        };
      }
      return rejectWithValue(
        'You are offline and no cached books are saved yet.',
      );
    }

    try {
      const books = await fetchBooksBySubject(targetSubject);
      const syncedAt = new Date().toISOString();
      await saveBookListCache({
        subject: targetSubject,
        books,
        cachedAt: syncedAt,
      });
      return {
        books,
        subject: targetSubject,
        syncedAt,
        fromCache: false,
      };
    } catch (error) {
      const cached = await loadBookListCache();
      if (cached && cached.books.length > 0) {
        return {
          books: cached.books,
          subject: cached.subject,
          syncedAt: cached.cachedAt,
          fromCache: true,
        };
      }
      const message =
        error instanceof ApiError || error instanceof Error
          ? error.message
          : 'Unable to load books from Open Library.';
      return rejectWithValue(message);
    }
  },
);

export const fetchBookDetails = createAsyncThunk(
  'books/fetchDetails',
  async (bookId: string, { getState, rejectWithValue }) => {
    const state = getState() as RootLikeState;
    const cachedDetail = state.books.detailsById[bookId];
    const fallbackBook =
      state.books.items.find(item => item.id === bookId) ??
      state.favourites.items.find(item => item.id === bookId);

    if (state.network.isOffline) {
      if (cachedDetail) {
        return cachedDetail;
      }
      if (fallbackBook) {
        return buildFallbackBookDetails(fallbackBook);
      }
      return rejectWithValue(
        'You are offline and details for this book have not been cached yet.',
      );
    }

    try {
      const detail = await fetchBookDetailsById(bookId, fallbackBook);
      await saveBookDetailToCache(detail);
      return detail;
    } catch (error) {
      if (cachedDetail) {
        return cachedDetail;
      }
      if (fallbackBook) {
        return buildFallbackBookDetails(fallbackBook);
      }
      const message =
        error instanceof ApiError || error instanceof Error
          ? error.message
          : 'Unable to load book details.';
      return rejectWithValue(message);
    }
  },
);

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    setSelectedSubject(state, action: PayloadAction<BookSubjectKey>) {
      state.subject = action.payload;
    },
    clearBooksError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(hydrateBookCache.fulfilled, (state, action) => {
        const { listCache, detailsCache } = action.payload;
        if (listCache && listCache.books.length > 0) {
          state.items = listCache.books;
          state.subject = listCache.subject;
          state.lastSyncedAt = listCache.cachedAt;
          state.isFromCache = true;
        }
        state.detailsById = detailsCache;
      })
      .addCase(fetchBooks.pending, (state, action) => {
        const isRefresh = Boolean(action.meta.arg?.isRefresh);
        if (isRefresh && state.items.length > 0) {
          state.isRefreshing = true;
        } else if (state.items.length === 0) {
          state.isLoading = true;
        } else {
          state.isRefreshing = true;
        }
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.items = action.payload.books;
        state.subject = action.payload.subject;
        state.lastSyncedAt = action.payload.syncedAt;
        state.isFromCache = action.payload.fromCache;
        state.error = null;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.isLoading = false;
        state.isRefreshing = false;
        state.error =
          typeof action.payload === 'string'
            ? action.payload
            : 'Unable to load books.';
      })
      .addCase(fetchBookDetails.pending, state => {
        state.detailsLoading = true;
        state.detailsError = null;
      })
      .addCase(fetchBookDetails.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.detailsById[action.payload.id] = action.payload;
        state.detailsError = null;
      })
      .addCase(fetchBookDetails.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError =
          typeof action.payload === 'string'
            ? action.payload
            : 'Unable to load book details.';
      });
  },
});

export const { setSelectedSubject, clearBooksError } = booksSlice.actions;
export default booksSlice.reducer;
