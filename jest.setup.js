import '@react-native-async-storage/async-storage';

// In-memory mock for AsyncStorage v3
jest.mock('@react-native-async-storage/async-storage', () => {
  let store = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async key => (key in store ? store[key] : null)),
      setItem: jest.fn(async (key, value) => {
        store[key] = String(value);
      }),
      removeItem: jest.fn(async key => {
        delete store[key];
      }),
      getMany: jest.fn(async keys => {
        const result = {};
        keys.forEach(k => {
          result[k] = k in store ? store[k] : null;
        });
        return result;
      }),
      setMany: jest.fn(async entries => {
        Object.entries(entries).forEach(([k, v]) => {
          store[k] = String(v);
        });
      }),
      removeMany: jest.fn(async keys => {
        keys.forEach(k => {
          delete store[k];
        });
      }),
      getAllKeys: jest.fn(async () => Object.keys(store)),
      clear: jest.fn(async () => {
        store = {};
      }),
    },
  };
});

// Mock react-native-keychain
jest.mock('react-native-keychain', () => {
  let stored = null;
  return {
    ACCESSIBLE: {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WhenUnlockedThisDeviceOnly',
    },
    setGenericPassword: jest.fn(async (username, password) => {
      stored = { username, password, service: 'com.readlist.auth', storage: 'Keychain' };
      return { service: 'com.readlist.auth', storage: 'Keychain' };
    }),
    getGenericPassword: jest.fn(async () => (stored ? stored : false)),
    hasGenericPassword: jest.fn(async () => Boolean(stored)),
    resetGenericPassword: jest.fn(async () => {
      stored = null;
      return true;
    }),
  };
});

// Mock @react-native-community/netinfo
jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock'),
);

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

// Mock react-native-vector-icons/Feather so component tests render clean accessible icons
jest.mock('react-native-vector-icons/Feather', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return function MockFeather(props) {
    return React.createElement(
      Text,
      { testID: props.testID, accessibilityLabel: props.name },
      props.name,
    );
  };
});
