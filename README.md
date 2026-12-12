# ReadList

Cross-platform React Native discovery app built for **IN3210 Mobile Applications Development — Assignment 2** (Index Number: **234101A**).

- **Domain (`1` — Books & Reading):** Discover books, view full book details, and curate a personal reading list using the free **Open Library API**.
- **Twist (`0` — Offline-first):** The last loaded book list and all saved favourites remain available with no internet connection, an offline banner appears when the device goes offline, and the feed automatically refreshes when connectivity returns.

---

## Features

- **User Authentication (DummyJSON + OS Keychain/Keystore)**
  - Login and registration screens built with `react-hook-form` + `zod` validation (`src/features/auth/validation.ts`).
  - Real DummyJSON authentication (`POST https://dummyjson.com/auth/login`, `GET https://dummyjson.com/auth/me`) and simulated registration (`POST https://dummyjson.com/users/add` followed by redirect to Login with the registered username pre-filled).
  - Auth tokens and user session metadata are stored securely via `react-native-keychain` (`src/features/auth/tokenStorage.ts`), never in `AsyncStorage`.
  - Authenticated header displays the signed-in user's name and provides a one-tap logout that clears Keychain credentials.
- **Typed Navigation**
  - Separate unauthenticated `AuthNavigator` (`Login`, `Register`) and authenticated `MainTabNavigator` (`HomeTab`, `FavouritesTab`).
  - `HomeStackNavigator` navigates from `HomeFeed` to `Details` passing only `{ bookId: string }` (`src/shared/types/navigation.ts`).
  - `DetailsScreen` fetches its own work and author details from Open Library by `bookId` (with offline cache fallback).
- **Offline-First Twist**
  - `@react-native-community/netinfo` monitors connectivity in `src/shared/network/useNetworkMonitor.ts`.
  - When offline, `OfflineBanner` appears with the last sync timestamp, and `HomeScreen` / `DetailsScreen` / `FavouritesScreen` serve cached data from `AsyncStorage`.
  - When connectivity returns (`offline -> online`), `fetchBooks` runs automatically to refresh the list.
- **Persisted Favourites**
  - Add or remove favourites directly from any `BookCard` on `HomeScreen`, from `DetailsScreen`, or from `FavouritesScreen`.
  - Favourites persist across app restarts in `AsyncStorage` (`src/features/favourites/favouritesStorage.ts`).
- **UI, Accessibility & Bonus Features**
  - Centralized theme tokens (`src/shared/theme/tokens.ts`), `Feather` icons everywhere (`src/shared/components/AppIcon.tsx`), responsive 1-column / 2-column grid (`useWindowDimensions`), and `>= 48 dp` minimum touch targets.
  - **Bonus — Persisted Dark Mode Toggle:** Header moon/sun button switches between light and dark themes and saves the preference in `AsyncStorage` (`src/shared/theme/ThemeContext.tsx`).
  - **Bonus — Animated Favourite Button + RNTL Component Tests:** `FavouriteButton` animates with `Animated.spring`, and component behavior is verified with `@testing-library/react-native`.

---

## Setup & Run Instructions

### Prerequisites

- **Node.js** `>= 22.11.0`
- **Java JDK 17** and **Android SDK / Android Studio** (for Android emulator or device)
- **Xcode & CocoaPods** on macOS (for iOS simulator or device)

### 1. Install Dependencies

```bash
npm install
```

For iOS (macOS only):

```bash
cd ios
bundle install
bundle exec pod install
cd ..
```

### 2. Run the App

Start Metro bundler in one terminal:

```bash
npm start
```

In a second terminal, launch Android or iOS:

```bash
# Android
npm run android

# iOS (macOS only)
npm run ios
```

### 3. Verify Code Quality & Tests

```bash
npm run typecheck
npm run lint
npm test
```

### Demo Credentials (DummyJSON)

DummyJSON provides public test accounts for `POST /auth/login`. For example:
- **Username:** `emilys`
- **Password:** `emilyspass`

You can also test registration on the **Create Account** screen, which sends `POST /users/add` to DummyJSON and redirects back to Login with the new username pre-filled.

---

## Architecture Overview

ReadList uses a **feature-based folder structure** under `src/` that cleanly decouples API calls, DTO mapping, state management, persistence, and UI screens:

```text
src/
├── app/
│   ├── hooks.ts                     # Typed useAppDispatch & useAppSelector
│   ├── store.ts                     # Redux Toolkit store configuration
│   └── navigation/
│       ├── AuthNavigator.tsx        # Unauthenticated Login / Register stack
│       ├── HomeStackNavigator.tsx   # HomeFeed -> Details({ bookId }) stack
│       ├── MainTabNavigator.tsx     # Bottom tabs (Home, Favourites)
│       └── RootNavigator.tsx        # Startup hydration + auth gate + NetInfo monitor
├── features/
│   ├── auth/
│   │   ├── authApi.ts               # DummyJSON /auth/login, /auth/me, /users/add
│   │   ├── authSlice.ts             # Auth thunks & session state
│   │   ├── tokenStorage.ts          # react-native-keychain wrapper
│   │   ├── validation.ts            # Zod schemas for login & registration
│   │   ├── components/FormInput.tsx
│   │   └── screens/
│   │       ├── LoginScreen.tsx
│   │       └── RegisterScreen.tsx
│   ├── books/
│   │   ├── booksApi.ts              # Open Library subjects, works, & author endpoints
│   │   ├── mappers.ts               # DTO-to-domain mappers & offline fallbacks
│   │   ├── bookCacheStorage.ts      # AsyncStorage offline cache for list & details
│   │   ├── booksSlice.ts            # Async thunks with offline fallback logic
│   │   ├── components/
│   │   │   ├── BookCard.tsx
│   │   │   └── SubjectChips.tsx
│   │   └── screens/
│   │       ├── HomeScreen.tsx
│   │       └── DetailsScreen.tsx
│   └── favourites/
│       ├── favouritesStorage.ts     # AsyncStorage persistence for saved books
│       ├── favouritesSlice.ts       # Toggle / remove / hydrate thunks
│       ├── components/FavouriteButton.tsx
│       └── screens/FavouritesScreen.tsx
└── shared/
    ├── api/httpClient.ts            # Fetch wrapper with timeout & typed ApiError
    ├── components/                  # AppHeader, AppIcon, OfflineBanner, PrimaryButton, ScreenStates
    ├── network/
    │   ├── networkSlice.ts          # Connectivity state
    │   └── useNetworkMonitor.ts     # NetInfo listener + auto-refresh on reconnect
    ├── storage/asyncStorage.ts      # Typed JSON helpers (non-sensitive data only)
    ├── theme/
    │   ├── tokens.ts                # Light/dark colors, spacing, typography, 48dp touch targets
    │   └── ThemeContext.tsx         # Persisted dark mode provider
    └── types/                       # Auth, Book, and Navigation TypeScript contracts
```

---

## State Management Choice

ReadList uses **Redux Toolkit (`@reduxjs/toolkit`) with `createAsyncThunk`** (`authSlice`, `booksSlice`, `favouritesSlice`, `networkSlice`).

I chose `createAsyncThunk` over RTK Query or Redux-Saga because the **Offline-first** requirement needs tight control over multi-step fallback rules: checking `network.isOffline` before making a request, hydrating from `AsyncStorage` immediately on startup, falling back to cached lists or saved favourites when an API request fails, and keeping Keychain session restoration working offline (clearing credentials only on `401`, not on network timeouts). Writing those flows as explicit thunks keeps the offline rules easy to trace and unit test without middleware boilerplate.

---

## Key Decisions

1. **Redux Toolkit + `createAsyncThunk` over RTK Query / Redux-Saga:**
   Our app fetches from two different APIs (DummyJSON for auth and Open Library for books/authors) and merges network state with local `AsyncStorage` caches and `react-native-keychain` credentials. `createAsyncThunk` lets each feature keep its API client (`booksApi.ts`, `authApi.ts`) and cache helper (`bookCacheStorage.ts`) completely plain and testable while orchestrating offline fallbacks in one place.

2. **Strict Separation of Sensitive vs. Non-Sensitive Persistence:**
   Auth tokens and session payloads live exclusively inside OS Keychain/Keystore via `react-native-keychain` (`tokenStorage.ts`), whereas book caches, saved favourites, and the dark-mode preference use `AsyncStorage`. On startup, `restoreSession` reads from Keychain and tolerates offline errors so a signed-in user can reopen ReadList with airplane mode enabled and still browse cached books and favourites.

3. **How the Offline-First Twist Works End-to-End:**
   - **Startup Hydration:** `RootNavigator` dispatches `hydrateBookCache` and `hydrateFavourites` on mount so previously loaded books and saved favourites appear immediately even before any network request completes.
   - **Connectivity Monitoring:** `useNetworkMonitor` listens to `@react-native-community/netinfo`, updates `state.network.isOffline`, and displays `OfflineBanner` across all screens whenever the device has no internet connection.
   - **Graceful Details Fallback:** Because `DetailsScreen` only receives `{ bookId }`, `fetchBookDetails` falls back to cached `BookDetails` or synthesizes details from the cached list / saved favourites when offline.
   - **Automatic Reconnect Refresh:** When `NetInfo` transitions from offline back to online, `useNetworkMonitor` automatically dispatches `fetchBooks({ isRefresh: true })` to sync fresh data from Open Library.

4. **DTO-to-Domain Mapping Layer (`src/features/books/mappers.ts`):**
   Open Library returns heterogeneous fields (e.g., `/works/OL45804W` keys, numeric `cover_id` values, and `description` as either a plain string or `{ type, value }`). Mapping DTOs into clean `Book` and `BookDetails` domain types keeps UI components simple and resilient to missing covers or descriptions.

---

## Screenshots

Capture and place screenshots in `docs/screenshots/` before final submission:

| Screen | Description | File Path |
| --- | --- | --- |
| Login | DummyJSON sign-in form with Zod validation & dark mode toggle | `docs/screenshots/01-login.png` |
| Home | Open Library book cards, subject chips, and user greeting | `docs/screenshots/02-home.png` |
| Details | Book details loaded by `bookId` with synopsis & favourite toggle | `docs/screenshots/03-details.png` |
| Favourites | Saved reading list persisted across restarts | `docs/screenshots/04-favourites.png` |
| Offline-first | Offline banner + cached book list & favourites with no network | `docs/screenshots/05-offline.png` |

---

## Demo Video Notes (`<= 3 minutes`)

1. **App Flow (~1 min):**
   - Show validation error on empty Login submit, then sign in with DummyJSON (`emilys`) -> lands on `HomeScreen` showing user's name in header.
   - Browse `HomeScreen` book cards, tap a book to open `DetailsScreen`, toggle **Save to Favourites**.
   - Switch to `Favourites` tab to verify saved item, then force-close and restart the app to prove Keychain session + persisted favourites survive restart.
   - Turn on Airplane Mode -> `OfflineBanner` appears, cached books & favourites remain browsable; turn connectivity back on -> list auto-refreshes.
2. **Code Walkthrough (~2 min):**
   - Walk through `src/app/navigation/` (auth gate, bottom tabs, typed `{ bookId }` stack param), `src/features/auth/tokenStorage.ts` (`react-native-keychain`), `src/features/books/` (`booksApi.ts`, `mappers.ts`, `booksSlice.ts`), `src/shared/network/useNetworkMonitor.ts` (offline-first twist), and `__tests__/` (`npm test` passing all 6 suites / 15 tests).
