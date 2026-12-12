import AsyncStorage from '@react-native-async-storage/async-storage';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../src/features/auth/authSlice';
import booksReducer, {
  fetchBookDetails,
  fetchBooks,
  hydrateBookCache,
} from '../src/features/books/booksSlice';
import favouritesReducer, {
  hydrateFavourites,
  toggleFavouriteAndPersist,
} from '../src/features/favourites/favouritesSlice';
import networkReducer, {
  setNetworkStatus,
} from '../src/shared/network/networkSlice';
import { Book } from '../src/shared/types/book';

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

const sampleBook: Book = {
  id: 'OL45804W',
  title: 'Pride and Prejudice',
  authors: ['Jane Austen'],
  coverUrl: 'https://covers.openlibrary.org/b/id/8091016-M.jpg',
  firstPublishYear: 1813,
  subjects: ['Fiction', 'Romance'],
  description: 'First published 1813 • Fiction • Romance',
  availabilityStatus: 'Open Access',
};

describe('Offline-first caching and Favourites persistence', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('caches fetched books and serves them when offline', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      text: async () =>
        JSON.stringify({
          key: '/subjects/fiction',
          name: 'fiction',
          work_count: 1,
          works: [
            {
              key: '/works/OL45804W',
              title: 'Pride and Prejudice',
              authors: [{ name: 'Jane Austen' }],
              cover_id: 8091016,
              first_publish_year: 1813,
              subject: ['Fiction', 'Romance'],
              availability: { status: 'open' },
            },
          ],
        }),
    }) as unknown as typeof fetch;

    const onlineStore = createTestStore();
    await onlineStore.dispatch(fetchBooks({ subject: 'fiction' }));

    expect(onlineStore.getState().books.items).toHaveLength(1);
    expect(onlineStore.getState().books.isFromCache).toBe(false);

    // Simulate app restart while offline
    const offlineStore = createTestStore();
    offlineStore.dispatch(
      setNetworkStatus({ isConnected: false, isInternetReachable: false }),
    );
    await offlineStore.dispatch(hydrateBookCache());
    await offlineStore.dispatch(fetchBooks({ subject: 'fiction' }));

    expect(offlineStore.getState().books.items).toHaveLength(1);
    expect(offlineStore.getState().books.items[0].title).toBe(
      'Pride and Prejudice',
    );
    expect(offlineStore.getState().books.isFromCache).toBe(true);
    expect(offlineStore.getState().books.error).toBeNull();
  });

  it('persists favourites across restarts and uses them as offline Details fallback', async () => {
    const store1 = createTestStore();
    await store1.dispatch(toggleFavouriteAndPersist(sampleBook));
    expect(store1.getState().favourites.items).toHaveLength(1);

    // Simulate fresh store after app restart while offline
    const store2 = createTestStore();
    store2.dispatch(
      setNetworkStatus({ isConnected: false, isInternetReachable: false }),
    );
    await store2.dispatch(hydrateFavourites());
    expect(store2.getState().favourites.items).toHaveLength(1);

    await store2.dispatch(fetchBookDetails('OL45804W'));
    const detail = store2.getState().books.detailsById.OL45804W;
    expect(detail).toBeDefined();
    expect(detail?.title).toBe('Pride and Prejudice');

    // Toggle again to remove
    await store2.dispatch(toggleFavouriteAndPersist(sampleBook));
    expect(store2.getState().favourites.items).toHaveLength(0);
  });
});
