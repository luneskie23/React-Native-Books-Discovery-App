import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Typed JSON wrapper over AsyncStorage for non-sensitive preferences,
 * favourites, and offline book caches. Auth tokens are stored in Keychain instead.
 */
export async function getStoredJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function setStoredJson<T>(key: string, value: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function removeStoredKey(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}
