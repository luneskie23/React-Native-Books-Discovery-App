# AI Usage Documentation

This file documents how AI coding assistance was used while building **ReadList** (IN3210 Assignment 2, index `234101A`) and highlights concrete instances where AI-generated code was inspected, corrected, or adjusted.

## How AI Tools Were Used

- **Project Scaffolding & Structure:** Generating the initial feature-based folder layout (`src/app/`, `src/features/auth/`, `src/features/books/`, `src/features/favourites/`, `src/shared/`) and TypeScript interfaces for DummyJSON and Open Library responses.
- **API & Persistence Boilerplate:** Writing typed wrappers around `fetch` (`src/shared/api/httpClient.ts`), `react-native-keychain` (`src/features/auth/tokenStorage.ts`), and `AsyncStorage` (`src/shared/storage/asyncStorage.ts`, `src/features/books/bookCacheStorage.ts`).
- **UI & Styling Tokens:** Structuring centralized light/dark theme tokens (`src/shared/theme/tokens.ts`), `BookCard`, `FormInput`, and `OfflineBanner` components with `Feather` icons and `>= 48 dp` touch targets.
- **Automated Tests:** Drafting Jest unit tests for Zod validation schemas, Open Library DTO mappers, Redux slices, offline caching, and React Native Testing Library component tests.

---

## Concrete Cases Where AI Output Was Corrected or Changed

### 1. Fixing React Native 0.89 & React 19 TypeScript Incompatibilities
- **What AI initially generated:** `<StatusBar backgroundColor={theme.colors.surface} ... />` in `App.tsx`, `ListHeaderComponent={... ? <Text>...</Text> : null}` in `HomeScreen.tsx`, and `onSubmitEditing={handleSubmit(onSubmit)}` in `LoginScreen.tsx`.
- **What failed:** Running `npx tsc --noEmit` against React Native `0.89.0` and `@types/react` `19.2.0` rejected all three: `StatusBarProps` no longer accepts `backgroundColor`, `FlatList`'s `ListHeaderComponent` does not accept `null`, and `react-hook-form`'s `handleSubmit` type (`BaseSyntheticEvent`) was incompatible with `TextInput`'s `NativeSyntheticEvent` where `bubbles` can be `undefined`.
- **How it was corrected:** Removed `backgroundColor` from `StatusBar`, changed the `ListHeaderComponent` fallback to `undefined`, and wrapped `onSubmitEditing` as `() => { handleSubmit(onSubmit)(); }`.

### 2. Updating Jest Mocks & Component Tests for `@react-native-async-storage/async-storage` v3 and `@testing-library/react-native` v14
- **What AI initially assumed:** That `@react-native-async-storage/async-storage` still shipped a built-in `jest/async-storage-mock` file, that `react-native-safe-area-context` rendered children automatically in Jest, and that `@testing-library/react-native`'s `render` / `fireEvent.press` were synchronous.
- **What failed:** `AsyncStorage` v3 (`^3.1.1`) no longer includes a `jest/` directory, `App.test.tsx` rendered an empty `<RNCSafeAreaProvider />` tree, and RNTL v14 (`^14.1.1`) returned Promises from `render`, `rerender`, and `fireEvent.press` (`TS2339`).
- **How it was corrected:** Built an explicit in-memory mock for `AsyncStorage` v3 (supporting `getItem`, `setItem`, `getMany`, `setMany`, `clear`) in `jest.setup.js`, wired `react-native-safe-area-context/jest/mock`, and updated component tests in `__tests__/App.test.tsx` and `__tests__/BookCardAndBanner.test.tsx` to `await` `render`, `rerender`, and `fireEvent.press`.

### 3. Preserving Offline Session Restoration in `authSlice.ts`
- **What AI initially drafted:** Clearing Keychain credentials whenever `GET /auth/me` threw an error during `restoreSession`.
- **Why it was changed:** With the **Offline-first** twist (`234101A`), restarting the app with airplane mode turned on causes `/auth/me` to fail with a network error. Clearing Keychain on any error would log the user out offline and block access to their cached book list and saved favourites.
- **How it was corrected:** Updated `restoreSession` in `src/features/auth/authSlice.ts` to clear Keychain **only** when the server returns HTTP `401` (expired/invalid token), while keeping the Keychain-stored session active on network errors so offline browsing continues seamlessly after restart.
