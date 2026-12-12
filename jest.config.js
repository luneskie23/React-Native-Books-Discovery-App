module.exports = {
  preset: '@react-native/jest-preset',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(@react-native|react-native|@react-navigation|@reduxjs/toolkit|react-redux|immer|react-native-vector-icons|react-native-screens|react-native-safe-area-context|@react-native-community/netinfo|@react-native-async-storage/async-storage|react-native-keychain)/)',
  ],
};
