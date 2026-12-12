import * as Keychain from 'react-native-keychain';
import { AuthSession } from '../../shared/types/auth';

const AUTH_KEYCHAIN_SERVICE = 'com.readlist.auth';

/**
 * Persists the authenticated session (tokens + user summary) in OS Keychain / Keystore.
 * Tokens are intentionally never written to AsyncStorage or MMKV.
 */
export async function saveAuthSession(session: AuthSession): Promise<void> {
  const payload = JSON.stringify(session);
  const result = await Keychain.setGenericPassword(
    session.user.username,
    payload,
    {
      service: AUTH_KEYCHAIN_SERVICE,
      accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    },
  );

  if (!result) {
    throw new Error('Unable to save credentials securely to Keychain.');
  }
}

export async function loadAuthSession(): Promise<AuthSession | null> {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: AUTH_KEYCHAIN_SERVICE,
    });
    if (!credentials || !credentials.password) {
      return null;
    }
    const parsed = JSON.parse(credentials.password) as AuthSession;
    if (!parsed?.accessToken || !parsed?.user?.username) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function clearAuthSession(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: AUTH_KEYCHAIN_SERVICE,
  });
}
