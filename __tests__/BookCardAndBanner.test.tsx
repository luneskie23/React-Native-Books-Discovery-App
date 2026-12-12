import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';
import { BookCard } from '../src/features/books/components/BookCard';
import { AppHeader } from '../src/shared/components/AppHeader';
import { OfflineBanner } from '../src/shared/components/OfflineBanner';
import { ThemeProvider } from '../src/shared/theme/ThemeContext';
import { Book } from '../src/shared/types/book';

const mockBook: Book = {
  id: 'OL101W',
  title: 'Dune',
  authors: ['Frank Herbert'],
  coverUrl: null,
  firstPublishYear: 1965,
  subjects: ['Science Fiction'],
  description: 'First published 1965 • Science Fiction',
  availabilityStatus: 'Available to Borrow',
};

describe('UI Component tests (RNTL)', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  it('shows OfflineBanner with last synced timestamp when offline', async () => {
    const { getByTestId, getByText, queryByTestId, rerender } = await render(
      <ThemeProvider>
        <OfflineBanner visible={true} lastSyncedLabel="14:05" />
      </ThemeProvider>,
    );

    expect(getByTestId('offline-banner')).toBeTruthy();
    expect(getByText('Last synced: 14:05')).toBeTruthy();

    await rerender(
      <ThemeProvider>
        <OfflineBanner visible={false} />
      </ThemeProvider>,
    );
    expect(queryByTestId('offline-banner')).toBeNull();
  });

  it('renders BookCard and passes only bookId when opened or book when favourited', async () => {
    const onPress = jest.fn();
    const onToggleFavourite = jest.fn();

    const { getByTestId, getByText } = await render(
      <ThemeProvider>
        <BookCard
          book={mockBook}
          isFavourite={false}
          onPress={onPress}
          onToggleFavourite={onToggleFavourite}
        />
      </ThemeProvider>,
    );

    expect(getByText('Dune')).toBeTruthy();
    expect(getByText('Frank Herbert')).toBeTruthy();

    await fireEvent.press(getByTestId('book-card-OL101W'));
    expect(onPress).toHaveBeenCalledWith('OL101W');

    await fireEvent.press(getByTestId('fav-toggle-OL101W'));
    expect(onToggleFavourite).toHaveBeenCalledWith(mockBook);
  });

  it('persists dark mode preference when toggling theme in AppHeader', async () => {
    const onLogout = jest.fn();
    const { getByTestId, getByText } = await render(
      <ThemeProvider>
        <AppHeader
          title="ReadList"
          subtitle="Welcome, Emily Johnson"
          onLogout={onLogout}
        />
      </ThemeProvider>,
    );

    expect(getByText('Welcome, Emily Johnson')).toBeTruthy();
    await fireEvent.press(getByTestId('theme-toggle-button'));

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        '@readlist/theme_mode',
        JSON.stringify('dark'),
      );
    });

    await fireEvent.press(getByTestId('logout-button'));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
