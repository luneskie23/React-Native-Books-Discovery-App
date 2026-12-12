import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { AppHeader } from '../../../shared/components/AppHeader';
import { OfflineBanner } from '../../../shared/components/OfflineBanner';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../../../shared/components/ScreenStates';
import { useTheme } from '../../../shared/theme/ThemeContext';
import { Book } from '../../../shared/types/book';
import type { HomeStackParamList } from '../../../shared/types/navigation';
import { logoutUser } from '../../auth/authSlice';
import { toggleFavouriteAndPersist } from '../../favourites/favouritesSlice';
import { BookSubjectKey } from '../booksApi';
import { fetchBooks, setSelectedSubject } from '../booksSlice';
import { BookCard } from '../components/BookCard';
import { SubjectChips } from '../components/SubjectChips';

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeFeed'>;

function formatSyncedTime(isoString: string | null): string | null {
  if (!isoString) {
    return null;
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const numColumns = width >= 720 ? 2 : 1;

  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const {
    items,
    subject,
    lastSyncedAt,
    isLoading,
    isRefreshing,
    isFromCache,
    error,
  } = useAppSelector(state => state.books);
  const favourites = useAppSelector(state => state.favourites.items);
  const isOffline = useAppSelector(state => state.network.isOffline);

  const favouriteIds = useMemo(
    () => new Set(favourites.map(item => item.id)),
    [favourites],
  );

  useEffect(() => {
    dispatch(fetchBooks({ subject }));
  }, [dispatch, subject]);

  const handleSelectSubject = useCallback(
    (nextSubject: BookSubjectKey) => {
      dispatch(setSelectedSubject(nextSubject));
    },
    [dispatch],
  );

  const handleRefresh = useCallback(() => {
    dispatch(fetchBooks({ subject, isRefresh: true }));
  }, [dispatch, subject]);

  const handleOpenDetails = useCallback(
    (bookId: string) => {
      navigation.navigate('Details', { bookId });
    },
    [navigation],
  );

  const handleToggleFavourite = useCallback(
    (book: Book) => {
      dispatch(toggleFavouriteAndPersist(book));
    },
    [dispatch],
  );

  const handleLogout = useCallback(() => {
    dispatch(logoutUser());
  }, [dispatch]);

  const userDisplayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Reader';

  const syncedLabel = formatSyncedTime(lastSyncedAt);

  const renderContent = () => {
    if (isLoading && items.length === 0) {
      return <LoadingState message="Discovering books from Open Library..." />;
    }

    if (error && items.length === 0) {
      return (
        <ErrorState
          title="Could not load books"
          message={error}
          onRetry={handleRefresh}
        />
      );
    }

    if (!isLoading && items.length === 0) {
      return (
        <EmptyState
          title="No books found"
          message="Try pulling to refresh or picking a different reading shelf."
          actionLabel="Refresh"
          onAction={handleRefresh}
        />
      );
    }

    return (
      <FlatList
        key={`grid-${numColumns}`}
        data={items}
        numColumns={numColumns}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingHorizontal: theme.spacing.lg },
        ]}
        columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        ListHeaderComponent={
          isFromCache && syncedLabel && !isOffline ? (
            <Text
              style={[
                theme.typography.caption,
                styles.cacheNote,
                { color: theme.colors.textMuted },
              ]}>
              Showing cached list (synced at {syncedLabel})
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <View style={numColumns > 1 ? styles.gridItem : undefined}>
            <BookCard
              book={item}
              isFavourite={favouriteIds.has(item.id)}
              onPress={handleOpenDetails}
              onToggleFavourite={handleToggleFavourite}
            />
          </View>
        )}
      />
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <AppHeader
        title="ReadList"
        subtitle={`Welcome, ${userDisplayName}`}
        onLogout={handleLogout}
      />
      <OfflineBanner visible={isOffline} lastSyncedLabel={syncedLabel} />
      <View style={styles.chipsWrapper}>
        <SubjectChips
          selected={subject}
          disabled={isOffline}
          onSelect={handleSelectSubject}
        />
      </View>
      <View style={styles.listWrapper}>{renderContent()}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chipsWrapper: {
    flexGrow: 0,
  },
  listWrapper: {
    flex: 1,
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 24,
  },
  columnWrapper: {
    gap: 12,
  },
  gridItem: {
    flex: 1,
  },
  cacheNote: {
    marginBottom: 8,
  },
});
