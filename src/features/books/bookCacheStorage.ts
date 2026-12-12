import {
  getStoredJson,
  setStoredJson,
} from '../../shared/storage/asyncStorage';
import { Book, BookDetails } from '../../shared/types/book';
import { BookSubjectKey } from './booksApi';

const BOOKS_LIST_CACHE_KEY = '@readlist/books_cache';
const BOOK_DETAILS_CACHE_KEY = '@readlist/book_details_cache';
const MAX_CACHED_DETAILS = 50;

export interface CachedBookList {
  subject: BookSubjectKey;
  books: Book[];
  cachedAt: string;
}

export async function loadBookListCache(): Promise<CachedBookList | null> {
  const cached = await getStoredJson<CachedBookList>(BOOKS_LIST_CACHE_KEY);
  if (!cached || !Array.isArray(cached.books)) {
    return null;
  }
  return cached;
}

export async function saveBookListCache(cache: CachedBookList): Promise<void> {
  await setStoredJson(BOOKS_LIST_CACHE_KEY, cache);
}

export async function loadBookDetailsCache(): Promise<
  Record<string, BookDetails>
> {
  const cached = await getStoredJson<Record<string, BookDetails>>(
    BOOK_DETAILS_CACHE_KEY,
  );
  return cached && typeof cached === 'object' ? cached : {};
}

export async function saveBookDetailToCache(
  detail: BookDetails,
): Promise<Record<string, BookDetails>> {
  const existing = await loadBookDetailsCache();
  const updated: Record<string, BookDetails> = {
    ...existing,
    [detail.id]: detail,
  };

  const keys = Object.keys(updated);
  if (keys.length > MAX_CACHED_DETAILS) {
    const sorted = keys.sort((a, b) =>
      (updated[b]?.lastUpdatedAt ?? '').localeCompare(
        updated[a]?.lastUpdatedAt ?? '',
      ),
    );
    const trimmed: Record<string, BookDetails> = {};
    for (const key of sorted.slice(0, MAX_CACHED_DETAILS)) {
      trimmed[key] = updated[key];
    }
    await setStoredJson(BOOK_DETAILS_CACHE_KEY, trimmed);
    return trimmed;
  }

  await setStoredJson(BOOK_DETAILS_CACHE_KEY, updated);
  return updated;
}
