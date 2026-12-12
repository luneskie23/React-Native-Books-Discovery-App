import {
  getStoredJson,
  setStoredJson,
} from '../../shared/storage/asyncStorage';
import { Book } from '../../shared/types/book';

const FAVOURITES_STORAGE_KEY = '@readlist/favourites';

export async function loadStoredFavourites(): Promise<Book[]> {
  const saved = await getStoredJson<Book[]>(FAVOURITES_STORAGE_KEY);
  return Array.isArray(saved) ? saved : [];
}

export async function saveStoredFavourites(items: Book[]): Promise<void> {
  await setStoredJson(FAVOURITES_STORAGE_KEY, items);
}
